import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://skillsair.com";

export default function robots(): MetadataRoute.Robots {
  // Staging (NEXT_PUBLIC_APP_ENV=staging) must never be indexed.
  if (process.env.NEXT_PUBLIC_APP_ENV === "staging") return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/apply/", "/apply", "/checkout", "/dashboard", "/api/", "/r/", "/payments/", "/order-confirmation/"] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
