import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RichText } from "@/components/marketing/RichText";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { TrackEvent } from "@/components/analytics/TrackEvent";
import { getGuide, getGuides, lexicalHeadings, lexicalText } from "@/lib/guides";
import { getSchools, type SchoolSummary } from "@/lib/catalog";
import { articleNode, breadcrumbNode, graph, webPageNode } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { readingMinutes } from "@/lib/seo/text";
import { absoluteUrl } from "@/lib/seo/site";
import { site } from "@/content/site";
import { formatShortDate } from "@/lib/offer";

export const revalidate = 600;

export async function generateStaticParams() {
  const guides = await getGuides();
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const result = await getGuide(params.slug);
  if (result.status !== "ok") return { title: "Guide", robots: { index: false, follow: true } };
  const { guide } = result;
  return pageMetadata({
    title: guide.title,
    description: guide.excerpt || lexicalText(guide.content?.root).slice(0, 300),
    path: `/guides/${guide.slug}`,
    type: "article",
    publishedTime: guide.publishedAt,
    modifiedTime: guide.updatedAt,
    noindex: guide.draft,
    ownImage: true,
    // Long titles, or ones that already name SkillsAir, skip the " | SkillsAir" suffix (≤ 60 in total).
    absoluteTitle: /SkillsAir/.test(guide.title) || guide.title.length > 48,
  });
}

export default async function GuidePage({ params }: { params: { slug: string } }) {
  const result = await getGuide(params.slug);
  if (result.status === "missing") notFound();
  // Throwing (not rendering a "try again" page) keeps the last good cached copy in place and
  // stops search engines from indexing an error message as the guide.
  if (result.status === "unavailable") throw new Error("Guide temporarily unavailable");
  const { guide } = result;
  const root = guide.content?.root;
  const bodyText = lexicalText(root);
  const minutes = readingMinutes(bodyText);
  const headings = lexicalHeadings(root);
  const path = `/guides/${guide.slug}`;
  const school = guide.schools[0] ?? null;
  const [schools, allGuides] = await Promise.all([getSchools().catch((): SchoolSummary[] => []), getGuides()]);
  const programmes = (schools.find((item) => item.slug === school?.slug)?.programmes ?? []).slice(0, 3);
  const related = allGuides
    .filter((item) => item.slug !== guide.slug)
    .sort((a, b) => Number(b.schools.some((s) => s.slug === school?.slug)) - Number(a.schools.some((s) => s.slug === school?.slug)))
    .slice(0, 3);
  const updated = guide.updatedAt || guide.publishedAt;
  const crumbs = [{ name: "Guides", path: "/guides" }, { name: guide.title, path }];

  return (
    <>
      <JsonLd
        data={graph(
          webPageNode({ path, name: guide.title, description: guide.excerpt || bodyText, dateModified: guide.updatedAt, about: `${absoluteUrl(path)}#article` }),
          breadcrumbNode(path, crumbs),
          articleNode({
            slug: guide.slug,
            title: guide.title,
            description: guide.excerpt || bodyText,
            datePublished: guide.publishedAt,
            dateModified: guide.updatedAt,
            imageUrl: guide.imageUrl,
            section: school?.name ?? null,
            wordCount: bodyText.split(" ").filter(Boolean).length,
          }),
        )}
      />
      <TrackEvent event="view_guide" params={{ guide: guide.slug }} />

      <article className="bg-white pb-16 pt-10 md:pb-24 md:pt-14">
        <div className="container-wide">
          <Breadcrumbs crumbs={crumbs} />
          <header className="mt-6 max-w-3xl">
            {school && (
              <Link href={`/schools/${school.slug}`} className="eyebrow hover:underline">
                {school.name}
              </Link>
            )}
            <h1 className="mt-3 text-[2rem] font-bold leading-[1.1] tracking-[-0.02em] text-navy md:text-[3rem]">{guide.title}</h1>
            {guide.excerpt && <p className="mt-4 text-lg text-neutral-700 md:text-xl">{guide.excerpt}</p>}
            <p className="mt-5 text-sm text-neutral-600">
              By the <Link href="/about" className="font-medium text-navy hover:underline">SkillsAir team</Link>
              {updated && (
                <>
                  {" · "}Updated <time dateTime={updated}>{formatShortDate(updated)}</time>
                </>
              )}
              {" · "}
              {minutes} min read
            </p>
          </header>

          <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 max-w-3xl">
              {guide.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- CMS media may be on any host the backend serves.
                <img src={guide.imageUrl} alt={guide.imageAlt} width={1200} height={630} className="mb-8 aspect-[1200/630] w-full rounded-2xl object-cover" />
              )}
              {headings.length >= 3 && (
                <nav aria-label="In this guide" className="mb-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-5">
                  <p className="font-semibold text-navy">In this guide</p>
                  <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-neutral-700">
                    {headings.map((heading) => (
                      <li key={heading.id}>
                        <a href={`#${heading.id}`} className="hover:text-navy hover:underline">{heading.text}</a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}
              <RichText root={root} className="prose-guide" />
            </div>

            <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-2xl bg-navy p-6 text-white">
                <p className="text-lg font-bold">Ready to learn it properly?</p>
                <p className="mt-2 text-neutral-300">
                  {school ? `The ${school.name} starts from zero` : "SkillsAir programmes start from zero"}, about {site.programme.weeklyHours} hours a week, with a verifiable certificate and internship access.
                </p>
                {programmes.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {programmes.map((programme) => (
                      <li key={programme.slug}>
                        <Link href={`/programmes/${programme.slug}`} className="font-semibold text-accent-300 hover:underline">
                          {programme.title} programme →
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href={school ? `/apply?school=${encodeURIComponent(school.slug)}` : "/apply"}
                  className="mt-5 flex min-h-12 items-center justify-center rounded-xl bg-accent px-5 font-semibold text-white hover:bg-accent-600"
                >
                  Apply free in 60 seconds
                </Link>
              </div>
              <div className="rounded-2xl border border-neutral-200 p-6">
                <p className="font-semibold text-navy">Not sure which skill fits you?</p>
                <p className="mt-2 text-neutral-700">15 quick taps, and you get your top 3 career matches.</p>
                <Link href="/quiz" className="mt-3 inline-block font-semibold text-accent-700 hover:underline">Take the Career Match quiz →</Link>
              </div>
            </aside>
          </div>

          {related.length > 0 && (
            <section className="mt-16 border-t border-neutral-200 pt-12">
              <h2 className="text-[1.5rem] font-bold text-navy md:text-[2rem]">Keep reading</h2>
              <ul className="mt-6 grid gap-4 md:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/guides/${item.slug}`} className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-navy">
                      <span className="font-bold text-navy">{item.title}</span>
                      {item.excerpt && <span className="mt-2 line-clamp-3 text-sm text-neutral-600">{item.excerpt}</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
