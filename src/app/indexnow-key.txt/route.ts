import { INDEXNOW_KEY, indexNowEnabled } from "@/lib/seo/indexnow";

/** The IndexNow key file: proves to search engines that pings for this host come from us. */
export function GET() {
  if (!indexNowEnabled()) return new Response("Not found", { status: 404 });
  return new Response(INDEXNOW_KEY, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" } });
}
