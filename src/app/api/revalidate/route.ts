import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { pingIndexNow } from "@/lib/seo/indexnow";
import { absoluteUrl } from "@/lib/seo/site";

/**
 * Called by the backend when a published programme, school or guide changes (see the backend's
 * src/lib/site-revalidate.ts). Refreshes those pages straight away instead of waiting for ISR,
 * then pings IndexNow so Bing re-crawls them.
 *
 *   POST /api/revalidate   Authorization: Bearer <REVALIDATE_SECRET>
 *   { "paths": ["/programmes/data-analysis", "/schools/school-of-data"] }
 */
export const dynamic = "force-dynamic";

const ALLOWED = /^\/(|schools|guides|learn-on-your-phone)(\/[a-z0-9-]{1,200})?$|^\/programmes\/[a-z0-9-]{1,200}$/;

function authorised(req: NextRequest): boolean {
  const secret = process.env.REVALIDATE_SECRET || "";
  if (secret.length < 24) return false;
  const given = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: NextRequest) {
  if (!authorised(req)) return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { paths?: unknown } | null;
  const paths = Array.isArray(body?.paths) ? body.paths.filter((path): path is string => typeof path === "string" && ALLOWED.test(path)).slice(0, 100) : [];
  if (!paths.length) return NextResponse.json({ error: "No valid paths" }, { status: 400 });

  for (const path of paths) revalidatePath(path);
  if (paths.some((path) => path.startsWith("/guides"))) revalidateTag("guides");
  // Lists and the sitemap change with any of them.
  revalidatePath("/sitemap.xml");
  revalidatePath("/schools");

  const indexNow = await pingIndexNow(paths.map((path) => absoluteUrl(path)));
  return NextResponse.json({ revalidated: paths, indexNow });
}
