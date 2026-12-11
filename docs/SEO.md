# SEO on skillsair.com

How search and AI-answer visibility is built into the site, and how to keep it working.
Strategy and the full rationale: the "SkillsAir SEO Strategy & Implementation Prompt" doc.

## What is where

| Concern | File |
| --- | --- |
| Canonical origin, JSON-LD ids, non-production hosts | `src/lib/seo/site.ts` |
| Page metadata (canonical, Open Graph, Twitter, default share image) | `src/lib/seo/metadata.ts` → `pageMetadata()` |
| Title/description trimming (≤ 60 / ≤ 155 characters, word boundary) | `src/lib/seo/text.ts` |
| schema.org builders (Organization, WebSite, Person, WebPage, BreadcrumbList, Course, FAQPage, ItemList, Article) | `src/lib/seo/jsonld.ts`, rendered with `src/components/seo/JsonLd.tsx` |
| Visible breadcrumbs | `src/components/seo/Breadcrumbs.tsx` |
| Share images (Space Grotesk, three-bar logo) | `src/lib/seo/og-image.tsx`; `opengraph-image.tsx` + `twitter-image.tsx` in `src/app`, programmes, schools, guides |
| robots.txt / sitemap.xml | `src/app/robots.ts`, `src/app/sitemap.ts` |
| Noindex header on staging/preview/sslip.io hosts | `src/middleware.ts` |
| IndexNow (Bing, Copilot) | `src/lib/seo/indexnow.ts`, `src/app/indexnow-key.txt/route.ts` |
| On-demand refresh from the backend | `src/app/api/revalidate/route.ts` |
| Organic / AI-assistant visit event (`seo_landing`) | `src/lib/seo/referrer.ts`, `src/components/analytics/AttributionCapture.tsx` |
| Guides hub (from the backend `posts` collection) | `src/lib/guides.ts`, `src/app/(public)/guides/` |

## Rules

1. Every public page uses `pageMetadata()`: a unique title (≤ 48 characters before " | SkillsAir", so ≤ 60 in total), a description of 140–155 characters, and its canonical path.
2. One H1 per page. Structured data must match what the page shows (FAQ text word for word). Never output `{{PLACEHOLDER}}` values, invented ratings or reviews.
3. The organisation and website are published once, from the root layout. Pages refer to them by `@id` (`ORG_ID`, `WEBSITE_ID`); never repeat the organisation block on a page.
4. Prices are not in structured data: they depend on the live scholarship window.
5. Private and transactional pages are `noindex` (`(protected)` layout, auth, checkout, payment callbacks, apply) and disallowed in robots.txt.
6. A public page whose data fails to load throws (so `src/app/(public)/error.tsx` answers with a 5xx and ISR keeps the last good copy). Never render a 200 "try again" page.
7. When a static page's copy changes, update its date in `src/app/sitemap.ts`.

## Guides

Guides are `posts` in Studio (Website → Posts). Title ≤ 60 characters, excerpt 140–155 characters (it is the meta description), one or more Schools (the first decides the hub section, the related programmes and the share image label), status Published.
Staging (`NEXT_PUBLIC_APP_ENV=staging`) also lists drafts, marked "Draft", so a guide can be reviewed on staging.skillsair.com before it goes live. Draft guides are never in the sitemap and are `noindex`.

H2 headings in the body become the guide's table of contents (shown when there are 3 or more).

## Refresh and IndexNow

Programmes and schools refresh every 5 minutes, guides every 10 (ISR). For instant updates the backend calls
`POST /api/revalidate` with `Authorization: Bearer $REVALIDATE_SECRET` and `{ "paths": ["/programmes/<slug>"] }`. The route revalidates those paths, the sitemap and `/schools`, then pings IndexNow when `INDEXNOW_KEY` is set (production builds only).

## Checks after each deploy

- `https://skillsair.com/robots.txt` lists the sitemap and has no Cloudflare-added block on AI crawlers (OAI-SearchBot, PerplexityBot, ClaudeBot, GPTBot if you want training use, Google-Extended).
- `https://skillsair.com/sitemap.xml` lists only live pages.
- Rich Results Test / Schema Markup Validator on a programme, a school, `/faq` and a guide: no errors.
- `curl -I https://staging.skillsair.com/` shows `X-Robots-Tag: noindex, nofollow`.
- Share a programme link on WhatsApp: the preview shows the generated image.
