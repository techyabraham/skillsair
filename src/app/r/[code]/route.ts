import { NextRequest, NextResponse } from "next/server";
import { resumeLead } from "@/lib/lead-resume";
import { LEAD_COOKIE, leadCookieOptions } from "@/lib/lead-session";
import { siteUrl } from "@/lib/site-origin";

/**
 * Personal offer link from WhatsApp and email (https://skillsair.com/r/<code>). Opening it
 * on any device restores the applicant's session and lands them on their offer.
 */
export async function GET(req: NextRequest, { params }: { params: { code: string } }) {
  const result = await resumeLead(req, params.code);
  if (!result) return NextResponse.redirect(siteUrl("/apply", req));
  // A coupon in the link (?coupon=CODE) is passed on to the offer page, which asks the backend whether it applies.
  const coupon = req.nextUrl.searchParams.get("coupon")?.trim() ?? "";
  const couponQuery = /^[A-Za-z0-9_-]{4,32}$/.test(coupon) ? `&coupon=${encodeURIComponent(coupon)}` : "";
  // "Chat with Imisi" links in follow-up emails add ?imisi=1: the offer page opens the chat with Imisi's greeting.
  const imisiQuery = req.nextUrl.searchParams.get("imisi") === "1" ? "&imisi=1" : "";
  const destination = result.programme
    ? `/apply/offer?programme=${encodeURIComponent(result.programme)}${couponQuery}${imisiQuery}`
    : "/apply";
  const response = NextResponse.redirect(siteUrl(destination, req));
  response.cookies.set(LEAD_COOKIE, result.leadToken, leadCookieOptions(process.env.NODE_ENV === "production"));
  return response;
}
