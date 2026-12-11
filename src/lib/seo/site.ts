/**
 * Shared SEO constants: the canonical origin and the stable JSON-LD ids that tie the
 * organisation, website, founder and pages together into one entity graph.
 */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://skillsair.com").replace(/\/+$/, "");

/** True on staging and preview builds (NEXT_PUBLIC_APP_ENV=staging); those are never indexed. */
export const isStagingBuild = process.env.NEXT_PUBLIC_APP_ENV === "staging";

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const FOUNDER_ID = `${SITE_URL}/about#founder`;

/** Absolute URL for a site path ("/programmes/x" → "https://skillsair.com/programmes/x"). */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `${SITE_URL}/` : `${SITE_URL}${clean}`;
}

/**
 * Hosts that must never be indexed even if a production build is served there: staging, preview
 * and Coolify's generated hosts. Checked by middleware, which adds `X-Robots-Tag: noindex`.
 */
export function isNonProductionHost(host: string | null | undefined): boolean {
  if (!host) return false;
  const name = host.toLowerCase().split(":")[0];
  if (name === "localhost" || name === "127.0.0.1") return false;
  return /^(staging|preview|dev|test)[.-]/.test(name) || name.endsWith(".sslip.io") || name.endsWith(".nip.io") || name.endsWith(".vercel.app");
}
