import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getGuides, type GuideSummary } from "@/lib/guides";
import { breadcrumbNode, graph, itemListNode, webPageNode } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { formatShortDate } from "@/lib/offer";

export const revalidate = 600;

const TITLE = "Tech career guides for young Africans";
const DESCRIPTION =
  "Free, practical guides: how to start a tech career in Nigeria, which skill to learn first, learning on your phone, landing an internship and more.";

export async function generateMetadata(): Promise<Metadata> {
  const guides = await getGuides();
  // An empty hub is a thin page: keep it out of the index until the first guide is published.
  return pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/guides", noindex: guides.length === 0 });
}

function GuideCard({ guide }: { guide: GuideSummary }) {
  const date = guide.updatedAt || guide.publishedAt;
  return (
    <li>
      <Link href={`/guides/${guide.slug}`} className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-colors hover:border-navy">
        {guide.schools[0] && <span className="eyebrow">{guide.schools[0].name}</span>}
        <span className="mt-2 text-lg font-bold leading-snug text-navy">{guide.title}</span>
        {guide.excerpt && <span className="mt-2 line-clamp-3 text-neutral-600">{guide.excerpt}</span>}
        <span className="mt-auto pt-4 text-sm text-neutral-500">
          {guide.draft ? "Draft (staging only) · " : ""}
          {date ? `Updated ${formatShortDate(date)}` : ""}
        </span>
      </Link>
    </li>
  );
}

export default async function GuidesPage() {
  const guides = await getGuides();
  const groups = new Map<string, { name: string; guides: GuideSummary[] }>();
  for (const guide of guides) {
    const school = guide.schools[0];
    const key = school?.slug ?? "general";
    if (!groups.has(key)) groups.set(key, { name: school?.name ?? "Getting started", guides: [] });
    groups.get(key)!.guides.push(guide);
  }

  return (
    <>
      <JsonLd
        data={graph(
          webPageNode({ path: "/guides", name: TITLE, description: DESCRIPTION, type: "CollectionPage" }),
          breadcrumbNode("/guides", [{ name: "Guides", path: "/guides" }]),
          guides.length ? itemListNode("/guides", TITLE, guides.map((guide) => ({ name: guide.title, path: `/guides/${guide.slug}` }))) : null,
        )}
      />
      <section className="bg-white pb-16 pt-10 md:pb-24 md:pt-14">
        <div className="container-wide">
          <Breadcrumbs crumbs={[{ name: "Guides", path: "/guides" }]} />
          <div className="mt-6 max-w-3xl">
            <p className="eyebrow">Guides</p>
            <h1 className="mt-3 text-[2.125rem] font-bold leading-[1.06] tracking-[-0.02em] text-navy md:text-[3.25rem]">{TITLE}</h1>
            <p className="mt-4 text-lg text-neutral-700">{DESCRIPTION}</p>
          </div>

          {guides.length === 0 ? (
            <div className="mt-12 max-w-2xl rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-neutral-700">
              <p className="font-semibold text-navy">Our first guides are on the way.</p>
              <p className="mt-2">
                Meanwhile, take the <Link href="/quiz" className="font-semibold text-accent-700 hover:underline">Career Match quiz</Link> to see which tech career fits you, or{" "}
                <Link href="/schools" className="font-semibold text-accent-700 hover:underline">browse the schools</Link>.
              </p>
            </div>
          ) : (
            Array.from(groups.entries()).map(([key, group]) => (
              <div key={key} className="mt-14">
                <h2 className="text-[1.5rem] font-bold text-navy md:text-[2rem]">{group.name}</h2>
                <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {group.guides.map((guide) => (
                    <GuideCard key={guide.slug} guide={guide} />
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
