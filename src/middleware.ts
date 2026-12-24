import { NextResponse, type NextRequest } from "next/server";
import { EXPERIMENT_COOKIE, parseAssignments, randomAssignments, serialiseAssignments } from "@/lib/experiments";
import { SIGNED_IN_COOKIE } from "@/lib/auth";
import { applyClientIpHeaders, backendUrl, clientIp } from "@/lib/backend-api";
import { siteOrigin } from "@/lib/site-origin";
import { isNonProductionHost } from "@/lib/seo/site";
import {
  REF_COOKIE,
  VISITOR_COOKIE,
  findRef,
  isBot,
  isValidRef,
  isValidVisitorId,
  parseTrackResponse,
  refCookieDecision,
  stripRef,
  utmFrom,
  type TrackOutcome,
} from "@/lib/referral";

const TRACK_TIMEOUT_MS = 1500;
const YEAR = 365 * 24 * 60 * 60;

/** utm_content values that can be a school slug (anything else gets the normal home page). */
const AD_SCHOOL = /^[a-z0-9][a-z0-9-]{0,59}$/;

/**
 * The home page: assigns a stable A/B variant on the first view (first-party cookie, 90 days)
 * and rewrites "/" to that variant's cached copy, /home-v/<cta>. Ad landings with a school in
 * utm_content go to /home-v/<cta>/<school>, which is rendered per visit for message match.
 * The address bar still shows "/".
 */
function routeHome(req: NextRequest): NextResponse {
  const existing = req.cookies.get(EXPERIMENT_COOKIE)?.value;
  const assignments = existing ? parseAssignments(existing) : randomAssignments();
  const adSchool = req.nextUrl.searchParams.get("utm_content")?.trim().toLowerCase() ?? "";
  const target = req.nextUrl.clone();
  target.pathname = AD_SCHOOL.test(adSchool) ? `/home-v/${assignments.cta}/${adSchool}` : `/home-v/${assignments.cta}`;
  const response = NextResponse.rewrite(target);
  if (!existing) response.cookies.set(EXPERIMENT_COOKIE, serialiseAssignments(assignments), { path: "/", maxAge: 90 * 24 * 60 * 60, sameSite: "lax" });
  return response;
}

/**
 * Keeps the readable `sa_signed_in` marker in step with the httpOnly login cookies, so the
 * browser only asks the backend "who am I?" when someone may actually be logged in. Without it,
 * every page load by a logged-out visitor made two backend calls (me, then refresh).
 */
function syncSignedInMarker(req: NextRequest, response: NextResponse): void {
  const hasSession = Boolean(req.cookies.get("sa_backend_access")?.value || req.cookies.get("sa_backend_refresh")?.value);
  const hasMarker = req.cookies.get(SIGNED_IN_COOKIE)?.value === "1";
  if (hasSession && !hasMarker) {
    response.cookies.set(SIGNED_IN_COOKIE, "1", { path: "/", maxAge: 30 * 24 * 60 * 60, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  } else if (!hasSession && hasMarker) {
    response.cookies.delete(SIGNED_IN_COOKIE);
  }
}

async function track(req: NextRequest, ref: string, visitorId: string, existing: string | undefined): Promise<TrackOutcome> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TRACK_TIMEOUT_MS);
  try {
    const headers = new Headers({ "Content-Type": "application/json", Accept: "application/json" });
    // The backend filters bots and hashes visitors with the visitor's own user agent.
    headers.set("User-Agent", req.headers.get("user-agent") ?? "");
    applyClientIpHeaders(headers, clientIp(req.headers));
    const response = await fetch(backendUrl("ambassadors/track"), {
      method: "POST",
      headers,
      cache: "no-store",
      signal: controller.signal,
      body: JSON.stringify({
        ref,
        landingPath: req.nextUrl.pathname.slice(0, 300),
        referrer: req.headers.get("referer")?.slice(0, 500) || undefined,
        utm: utmFrom(req.nextUrl),
        visitorId,
        existing: existing && existing.length <= 1000 ? existing : undefined,
      }),
    });
    return parseTrackResponse(response.status, await response.json().catch(() => null));
  } catch {
    return { kind: "failed" };
  } finally {
    clearTimeout(timer);
  }
}

/** ?skr=<CODE> on any page (legacy ?ref= links too): track the click and clean the URL. */
async function handleReferral(req: NextRequest, ref: string): Promise<NextResponse> {
  const cleaned = stripRef(req.nextUrl);
  const target = new URL(`${cleaned.pathname}${cleaned.search}`, `${siteOrigin(req)}/`);
  const response = NextResponse.redirect(target, 307);
  const userAgent = req.headers.get("user-agent");
  if (!isValidRef(ref) || isBot(userAgent)) return response;

  const secure = process.env.NODE_ENV === "production";
  const cookieOptions = { httpOnly: true, secure, sameSite: "lax" as const, path: "/" };
  let visitorId = req.cookies.get(VISITOR_COOKIE)?.value;
  if (!isValidVisitorId(visitorId)) {
    visitorId = crypto.randomUUID();
    response.cookies.set(VISITOR_COOKIE, visitorId, { ...cookieOptions, maxAge: YEAR });
  }

  const existing = req.cookies.get(REF_COOKIE)?.value;
  const decision = refCookieDecision(await track(req, ref, visitorId, existing), ref, existing);
  if (decision) response.cookies.set(REF_COOKIE, decision.value, { ...cookieOptions, maxAge: decision.maxAge });
  return response;
}

async function route(req: NextRequest): Promise<NextResponse> {
  const ref = findRef(req.nextUrl);
  if (ref !== null) return handleReferral(req, ref);
  if (req.nextUrl.pathname === "/") return routeHome(req);
  return NextResponse.next();
}

export async function middleware(req: NextRequest) {
  const response = await route(req);
  syncSignedInMarker(req, response);
  // Staging, preview and Coolify-generated hosts are never indexed, even when they run a
  // production build (belt and braces with NEXT_PUBLIC_APP_ENV=staging).
  if (isNonProductionHost(req.headers.get("x-forwarded-host") ?? req.headers.get("host"))) response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  // Every page, so ?skr= works anywhere. Legacy ?ref= links remain supported. Pages without a
  // referral parameter pass through (the home page also gets its A/B cookie); static paths skip it.
  matcher: ["/((?!_next/|api/|favicon\\.ico|.*\\.[A-Za-z0-9]+$).*)"],
};
