import type { MetadataRoute } from "next";
import { SITE_URL, isStagingBuild } from "@/lib/seo/site";

/** Private or transactional paths: nothing there should appear in search. */
const PRIVATE_PATHS = [
  "/api/",
  "/apply",
  "/checkout",
  "/dashboard",
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/billing/",
  "/payments/",
  "/subscriptions/",
  "/order-confirmation/",
  "/offline",
  "/r/",
  "/unsubscribe",
  "/email-preferences",
];

export default function robots(): MetadataRoute.Robots {
  // Staging (NEXT_PUBLIC_APP_ENV=staging) must never be indexed.
  if (isStagingBuild) return { rules: [{ userAgent: "*", disallow: "/" }] };
  // One group for every crawler, including AI search crawlers (OAI-SearchBot, PerplexityBot,
  // ClaudeBot, Google-Extended...): being readable by them is how SkillsAir gets cited in AI
  // answers. NOTE: Cloudflare can prepend its own rules that block AI crawlers ("AI Crawl
  // Control" / managed robots.txt); check the live /robots.txt after every Cloudflare change.
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE_PATHS }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
