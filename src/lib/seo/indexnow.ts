import { SITE_URL, isStagingBuild } from "@/lib/seo/site";

/**
 * IndexNow tells Bing (and Yandex, Naver, Seznam, Yep) the moment a URL is added, changed or
 * removed. Bing's index feeds Microsoft Copilot, so this also speeds up AI-answer freshness.
 * Google does not use IndexNow; it reads the sitemap.
 *
 * Needs INDEXNOW_KEY (8–128 letters, digits or dashes). The key is served at /indexnow-key.txt.
 */
export const INDEXNOW_KEY = (process.env.INDEXNOW_KEY || "").trim();
export const INDEXNOW_KEY_PATH = "/indexnow-key.txt";

export function indexNowEnabled(): boolean {
  return !isStagingBuild && /^[A-Za-z0-9-]{8,128}$/.test(INDEXNOW_KEY);
}

/** Pings IndexNow for up to 10,000 absolute URLs on this site. Never throws. */
export async function pingIndexNow(urls: string[]): Promise<{ sent: number; status: number | null }> {
  const siteHost = new URL(SITE_URL).host;
  const list = Array.from(new Set(urls)).filter((url) => {
    try {
      return new URL(url).host === siteHost;
    } catch {
      return false;
    }
  });
  if (!indexNowEnabled() || !list.length) return { sent: 0, status: null };
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: siteHost, key: INDEXNOW_KEY, keyLocation: `${SITE_URL}${INDEXNOW_KEY_PATH}`, urlList: list.slice(0, 10000) }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    return { sent: list.length, status: response.status };
  } catch {
    return { sent: 0, status: null };
  }
}
