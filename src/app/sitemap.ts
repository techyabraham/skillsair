import type { MetadataRoute } from "next";
import { getSchools } from "@/lib/catalog";
import { getGuides } from "@/lib/guides";
import { SITE_URL, isStagingBuild } from "@/lib/seo/site";
import { helpArticles } from "@/content/help/articles";

export const revalidate = 3600;

/**
 * Last real content change of each static page. Update a date when that page's copy changes:
 * a lastmod that changes on every build teaches search engines to ignore it.
 * (priority and changefreq are left out: Google ignores both.)
 */
const STATIC_PAGES: Array<{ path: string; updated: string }> = [
  { path: "", updated: "2026-12-11" },
  { path: "/schools", updated: "2026-12-11" },
  { path: "/scholarship", updated: "2026-12-11" },
  { path: "/learn-on-your-phone", updated: "2026-12-11" },
  { path: "/outcomes", updated: "2026-12-11" },
  { path: "/about", updated: "2026-12-11" },
  { path: "/faq", updated: "2026-12-11" },
  { path: "/contact", updated: "2026-12-11" },
  { path: "/quiz", updated: "2026-12-11" },
  { path: "/help", updated: "2026-12-23" },
  { path: "/privacy", updated: "2026-12-23" },
  { path: "/terms", updated: "2026-12-23" },
  { path: "/refunds", updated: "2026-12-23" },
  { path: "/cookies", updated: "2026-12-23" },
  { path: "/laptop-rules", updated: "2026-12-11" },
];

/** Help Center articles (src/content/help/articles.ts), each with its own updated date. */
const HELP_PAGES = helpArticles.map((article) => ({ path: `/help/${article.slug}`, updated: article.updated }));

const dateOf = (value: string | null | undefined) => (value && !Number.isNaN(Date.parse(value)) ? new Date(value) : null);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isStagingBuild) return [];
  const entries: MetadataRoute.Sitemap = [...STATIC_PAGES, ...HELP_PAGES].map((page) => ({ url: `${SITE_URL}${page.path || "/"}`, lastModified: new Date(page.updated) }));

  const [schools, guides] = await Promise.all([getSchools().catch(() => []), getGuides()]);
  const listed = new Set<string>();
  for (const school of schools) {
    // A school page changes when one of its programmes does.
    const latest = school.programmes
      .map((programme) => dateOf(programme.updatedAt))
      .filter((date): date is Date => Boolean(date))
      .sort((a, b) => b.getTime() - a.getTime())[0];
    entries.push({ url: `${SITE_URL}/schools/${school.slug}`, ...(latest ? { lastModified: latest } : {}) });
    for (const programme of school.programmes) {
      if (listed.has(programme.slug)) continue;
      listed.add(programme.slug);
      const updated = dateOf(programme.updatedAt);
      entries.push({ url: `${SITE_URL}/programmes/${programme.slug}`, ...(updated ? { lastModified: updated } : {}) });
    }
  }

  const published = guides.filter((guide) => !guide.draft);
  if (published.length) {
    const newest = published.map((guide) => dateOf(guide.updatedAt)).filter((date): date is Date => Boolean(date)).sort((a, b) => b.getTime() - a.getTime())[0];
    entries.push({ url: `${SITE_URL}/guides`, ...(newest ? { lastModified: newest } : {}) });
    for (const guide of published) {
      const updated = dateOf(guide.updatedAt || guide.publishedAt);
      entries.push({ url: `${SITE_URL}/guides/${guide.slug}`, ...(updated ? { lastModified: updated } : {}) });
    }
  }
  return entries;
}
