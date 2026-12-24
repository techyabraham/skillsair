import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section } from "@/components/marketing/Section";
import { FAQAccordion } from "@/components/marketing/FAQAccordion";
import { RequirementsList } from "@/components/marketing/RequirementsList";
import { TrackEvent } from "@/components/analytics/TrackEvent";
import { ProgrammeActions, PreviewCurriculum, WatchPreviewButton } from "@/components/programme/ProgrammeClient";
import { SoftCapture } from "@/components/programme/SoftCapture";
import { AdirePattern } from "@/components/marketing/AdirePattern";
import { getProgramme } from "@/lib/programme";
import { getScholarshipWindow } from "@/lib/scholarship";
import { formatShortDate } from "@/lib/offer";
import { faqs, type FaqItem } from "@/content/faq";
import { guidedPlanOn, site } from "@/content/site";
import { schoolCopy } from "@/content/schools";
import { getSchools, type SchoolSummary } from "@/lib/catalog";
import { SchoolIcon } from "@/components/marketing/SchoolIcon";
import { AtAGlance, HowItWorks, ScholarshipBand, WhySkillsAir } from "@/components/marketing/Landing";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getGuides } from "@/lib/guides";
import { breadcrumbNode, courseNode, faqNodes, graph, webPageNode } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/seo/site";
import { firstThatFits } from "@/lib/seo/text";

// Cached and refreshed every 5 minutes (ISR); enrolment state loads client-side.
export const revalidate = 300;

// No pages are built ahead of time; each one is built on its first visit and then served from
// the cache (rebuilt in the background every 5 minutes). Without this, Next.js 14 rebuilt the
// page on every single visit, despite `revalidate`.
export function generateStaticParams() {
  return [];
}


export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const result = await getProgramme(params.slug);
  if (result.status !== "ok") return { title: "Programme" };
  const { course, metaTitle, metaDescription: cmsDescription, weeklyHours, phoneFriendly } = result.programme;
  // Studio's SEO title (lint-checked to ≤ 60 characters) wins. Otherwise the most specific formula
  // that fits 48 characters, so the whole title stays ≤ 60 once the template adds " | SkillsAir".
  const title =
    metaTitle ||
    firstThatFits([`${course.title} Course Online in Nigeria`, `${course.title} Course in Nigeria`, `${course.title} Course Online`, `${course.title} Course`], 48);
  const fallback = `Learn ${course.title} online${phoneFriendly ? ", even on your phone" : ""}, about ${weeklyHours} hours a week${guidedPlanOn ? ` on a guided ${site.programme.planWeeks}-week plan` : ""}. Verifiable certificate and internship access. Apply free.`;
  const description = cmsDescription || (course.excerpt && course.excerpt.length >= 110 ? course.excerpt : fallback);
  // The share image comes from ./opengraph-image.tsx (generated per programme).
  // Titles that already name SkillsAir, or are too long for the suffix, skip " | SkillsAir".
  return pageMetadata({ title, description, path: `/programmes/${course.slug}`, absoluteTitle: /SkillsAir/.test(title) || title.length > 48, ownImage: true });
}

export default async function ProgrammePage({ params }: { params: { slug: string } }) {
  const result = await getProgramme(params.slug);
  if (result.status === "missing") notFound();
  // Throw rather than render a "loading slowly" page: ISR then keeps serving the last good copy,
  // and search engines never index an error message as the programme (src/app/(public)/error.tsx).
  if (result.status === "unavailable") throw new Error("Programme temporarily unavailable");
  const { programme } = result;
  const { course } = programme;
  const scholarship = await getScholarshipWindow();
  const applyLabel = "Apply for this programme →";
  const applyHref = `/apply?programme=${encodeURIComponent(course.slug)}`;
  const copy = schoolCopy(programme.school?.name ?? "");
  const whoFor = programme.whoFor.length ? programme.whoFor : copy.whoFor;
  const projectsList = programme.projects;
  const [schools, guides] = await Promise.all([getSchools().catch((): SchoolSummary[] => []), getGuides()]);
  const relatedGuides = guides.filter((guide) => guide.schools.some((school) => school.slug === programme.school?.slug)).slice(0, 3);
  const siblings = (schools.find((school) => school.slug === programme.school?.slug)?.programmes ?? []).filter((item) => item.slug !== course.slug).slice(0, 3);
  // Programme-specific questions first, then the general ones that apply to every programme.
  const ownFaqs: FaqItem[] = programme.faq.map((item, index) => ({ id: `programme-${index}`, ...item }));
  const generalFaqs = faqs.filter((faq) => ["beginner", "why-cheap", "phone", "start", "how-long", "certificate", "refunds"].includes(faq.id));
  const programmeFaqs = [...ownFaqs, ...generalFaqs.filter((faq) => !ownFaqs.some((own) => own.question.toLowerCase() === faq.question.toLowerCase()))].slice(0, 10);
  const pagePath = `/programmes/${course.slug}`;
  const firstHeading = programme.about.findIndex((block, index) => index > 0 && block.type === "heading");
  const aboutIntro = firstHeading > 0 ? programme.about.slice(0, firstHeading) : programme.about.slice(0, 2);
  const aboutRest = programme.about.slice(aboutIntro.length);
  const renderAbout = (block: (typeof programme.about)[number], index: number) =>
    block.type === "heading" ? (
      <h2 key={index} className="pt-4 text-[1.5rem] font-bold leading-[1.2] text-navy first:pt-0 md:text-[2rem]">{block.text}</h2>
    ) : block.type === "list" ? (
      <ul key={index} className="list-disc space-y-1.5 pl-6">
        {block.items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    ) : (
      <p key={index}>{block.text}</p>
    );
  const showSlots = process.env.NODE_ENV !== "production";

  const crumbs = [
    { name: "Schools", path: "/schools" },
    ...(programme.school ? [{ name: programme.school.name, path: `/schools/${programme.school.slug}` }] : []),
    { name: course.title, path: pagePath },
  ];
  const pageDescription = programme.metaDescription || course.excerpt || course.description;
  const structuredData = graph(
    webPageNode({ path: pagePath, name: course.title, description: pageDescription, dateModified: programme.updatedAt, about: `${absoluteUrl(pagePath)}#course` }),
    breadcrumbNode(pagePath, crumbs),
    courseNode({
      slug: course.slug,
      title: course.title,
      description: pageDescription,
      outcomes: course.outcomes,
      requirements: course.requirements,
      tools: programme.tools,
      weeklyHours: programme.weeklyHours,
      durationMonths: programme.durationMonths,
      planWeeks: guidedPlanOn ? site.programme.planWeeks : null,
      phoneFriendly: programme.phoneFriendly,
      schoolName: programme.school?.name ?? null,
      sections: course.curriculum.map((section) => ({ title: section.title, lessons: section.lessons?.length ?? 0 })),
      dateModified: programme.updatedAt,
      imageUrl: course.thumbnail && /^https:\/\//.test(course.thumbnail) ? course.thumbnail : absoluteUrl("/opengraph-image"),
    }),
    programmeFaqs.length ? { "@type": "FAQPage", "@id": `${absoluteUrl(pagePath)}#faq`, mainEntity: faqNodes(pagePath, programmeFaqs) } : null,
  );

  return (
    <>
      <JsonLd data={structuredData} />
      <TrackEvent event="view_programme" params={{ programme: course.slug }} />

      {/* Hero: the promise, the facts and the two actions, on navy over the adire pattern. */}
      <section className="relative overflow-hidden border-t border-primary-800 bg-navy text-white">
        <AdirePattern opacity={0.45} />
        <div className="container-wide relative grid gap-10 py-14 md:py-20 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-center lg:gap-14">
          <div className="flex flex-col gap-5">
            <Breadcrumbs crumbs={crumbs} tone="dark" />
            <p className="eyebrow flex items-center gap-2.5 text-accent-300">
              {programme.school && (
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white">
                  <SchoolIcon name={programme.school.name} className="h-5 w-5" />
                </span>
              )}
              Programme
            </p>
            <h1 className="max-w-3xl text-[2.25rem] font-bold leading-[1.05] tracking-[-0.025em] text-white md:text-[3.5rem]">{course.title}</h1>
            <p className="max-w-2xl text-lg text-neutral-300 md:text-xl">{course.excerpt || copy.pitch}</p>
            <ul className="flex flex-wrap gap-2 text-sm">
              {[
                site.programme.format,
                ...(guidedPlanOn ? ["Weekly goals and reminders"] : []),
                `~${programme.weeklyHours} hrs/week`,
                "Verifiable certificate",
                ...(programme.phoneFriendly ? ["📱 Phone-friendly"] : []),
              ].map((fact) => (
                <li key={fact} className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5">{fact}</li>
              ))}
            </ul>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <ProgrammeActions slug={course.slug} courseId={course.id} applyLabel={applyLabel} />
              {programme.previewLessonId && <WatchPreviewButton />}
            </div>
            <p className="text-sm text-neutral-300">Free to apply · Takes 60 seconds · Watch a free lesson first</p>
          </div>
          <AtAGlance
            items={[
              { label: "Format", value: `Online, ${site.programme.format[0].toLowerCase()}${site.programme.format.slice(1)}` },
              { label: "Starting point", value: "Start from zero" },
              { label: "Time", value: `About ${programme.weeklyHours} hrs a week` },
              { label: "Designed to take", value: `About ${programme.durationMonths} months` },
              { label: "Device", value: programme.phoneFriendly ? "Phone or laptop" : "Laptop for some lessons" },
              { label: "Start", value: "Today" },
            ]}
            footer={
              scholarship.isOpen ? (
                <p><span className="font-semibold text-success-dark">● Access Scholarship open</span> until {formatShortDate(scholarship.closesAt)}. Apply to see your price.</p>
              ) : (
                <p>Apply to see your price. We&apos;ll tell you first when the next Access Scholarship window opens.</p>
              )
            }
          />
        </div>
      </section>

      {programme.about.length > 1 && (
        <section className="bg-white pt-16 md:pt-24">
          <div className="container-wide">
            <div className="max-w-3xl">
              <p className="eyebrow">About this programme</p>
              {/* The opening paragraphs show; the rest (it repeats the sections below in prose) folds away. */}
              <div className="mt-3 space-y-4 text-neutral-800 md:text-lg">
                {aboutIntro.map(renderAbout)}
              </div>
              {aboutRest.length > 0 && (
                <details className="group mt-4">
                  <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-2 font-semibold text-accent-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800 [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">Read the full description</span>
                    <span className="hidden group-open:inline">Show less</span>
                  </summary>
                  <div className="mt-4 space-y-4 text-neutral-800 md:text-lg">{aboutRest.map(renderAbout)}</div>
                </details>
              )}
            </div>
          </div>
        </section>
      )}

      {course.outcomes.length > 0 && (
        <section className="bg-white py-16 md:py-24">
          <div className="container-wide">
            <p className="eyebrow">Outcomes</p>
            <h2 className="mt-3 max-w-2xl text-[1.75rem] font-bold leading-[1.15] text-navy md:text-[2.5rem]">What you&apos;ll be able to do</h2>
            <ul className="mt-10 grid gap-4 md:grid-cols-2">
              {course.outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-5 text-neutral-800">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-success-light text-success-dark" aria-hidden="true">✓</span>
                  {outcome}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {(programme.tools.length > 0 || programme.careerPaths.length > 0) && (
        <section className="bg-white pb-16 md:pb-24">
          <div className="container-wide grid gap-10 lg:grid-cols-2">
            {programme.tools.length > 0 && (
              <div>
                <p className="eyebrow">Tools</p>
                <h2 className="mt-3 text-[1.5rem] font-bold leading-[1.15] text-navy md:text-[2rem]">Tools you&apos;ll use</h2>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {programme.tools.map((tool) => (
                    <li key={tool} className="rounded-full border border-neutral-200 bg-neutral-50 px-3.5 py-1.5 text-sm font-medium text-neutral-800">{tool}</li>
                  ))}
                </ul>
              </div>
            )}
            {programme.careerPaths.length > 0 && (
              <div>
                <p className="eyebrow">Where it can lead</p>
                <h2 className="mt-3 text-[1.5rem] font-bold leading-[1.15] text-navy md:text-[2rem]">Roles this prepares you for</h2>
                <ul className="mt-6 grid gap-2">
                  {programme.careerPaths.map((role) => (
                    <li key={role} className="flex gap-2 text-neutral-800"><span className="text-accent-700" aria-hidden="true">→</span>{role}</li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-neutral-600">A certificate shows what you&apos;ve learned; it isn&apos;t a job guarantee. Your projects and practice do the persuading.</p>
              </div>
            )}
          </div>
        </section>
      )}

      <section id="curriculum" className="scroll-mt-24 bg-neutral-50 py-16 md:py-24">
        <div className="container-wide grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <p className="eyebrow">Curriculum</p>
            <h2 className="mt-3 text-[1.75rem] font-bold leading-[1.15] text-navy md:text-[2.5rem]">Step by step, from the basics</h2>
            <p className="mt-4 text-neutral-700">
              {guidedPlanOn
                ? `Short lessons planned for each weekday, Monday to Friday, about ${programme.weeklyHours} hours a week. A lesson or two each weekday, and you can always go ahead.`
                : `Short lessons, about ${programme.weeklyHours} hours a week.`}{" "}
              Open the free preview to see how the lessons work before you apply.
            </p>
            {projectsList.length > 0 && (
              <div className="mt-8 rounded-2xl bg-white p-6 ring-1 ring-neutral-200">
                <p className="font-semibold text-navy">Projects you&apos;ll build</p>
                <ul className="mt-3 space-y-2 text-neutral-700">
                  {projectsList.map((project) => (
                    <li key={project} className="flex gap-2"><span className="text-accent-700" aria-hidden="true">→</span>{project}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div>
            <PreviewCurriculum sections={course.curriculum} slug={course.slug} />
          </div>
        </div>
      </section>

      <section className="bg-white py-16 md:py-24">
        <div className="container-wide grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Who it&apos;s for</p>
            <h2 className="mt-3 text-[1.75rem] font-bold leading-[1.15] text-navy md:text-[2.25rem]">Is this programme for you?</h2>
            <ul className="mt-8 grid gap-3">
              {whoFor.map((line) => (
                <li key={line} className="rounded-xl border border-neutral-200 bg-white p-4 font-medium text-neutral-800">{line}</li>
              ))}
            </ul>
            {showSlots && programme.whoFor.length === 0 && (
              <p className="mt-4 rounded-xl border-2 border-dashed border-warning p-3 text-sm text-neutral-800">
                Using the school&apos;s default &ldquo;who it&apos;s for&rdquo;. Add programme-specific lines to this course in the admin. (Shown in development only.)
              </p>
            )}
          </div>
          <div>
            <p className="eyebrow">What you&apos;ll need</p>
            <h2 className="mt-3 text-[1.75rem] font-bold leading-[1.15] text-navy md:text-[2.25rem]">Before you start</h2>
            <div className="mt-8">
              <RequirementsList requirements={course.requirements} phoneFriendly={programme.phoneFriendly} />
            </div>
          </div>
        </div>
      </section>

      <HowItWorks applyHref={applyHref} />
      <WhySkillsAir />
      <ScholarshipBand isOpen={scholarship.isOpen} closesAt={scholarship.closesAt} applyHref={applyHref} />

      <Section title={`${course.title}: your questions answered`}>
        <div className="max-w-3xl"><FAQAccordion items={programmeFaqs} /></div>
        {programme.updatedAt && (
          <p className="mt-8 text-sm text-neutral-500">
            Programme details last updated <time dateTime={programme.updatedAt}>{formatShortDate(programme.updatedAt)}</time>.
          </p>
        )}
      </Section>

      {relatedGuides.length > 0 && (
        <section className="bg-white pb-16 md:pb-20">
          <div className="container-wide">
            <h2 className="text-[1.5rem] font-bold text-navy md:text-[2rem]">Guides for this career</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
              {relatedGuides.map((guide) => (
                <li key={guide.slug}>
                  <Link href={`/guides/${guide.slug}`} className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-navy">
                    <span className="font-bold text-navy">{guide.title}</span>
                    {guide.excerpt && <span className="mt-2 line-clamp-3 text-sm text-neutral-600">{guide.excerpt}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {siblings.length > 0 && programme.school && (
        <section className="bg-neutral-50 py-16 md:py-20">
          <div className="container-wide">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-[1.5rem] font-bold text-navy md:text-[2rem]">More from the {programme.school.name}</h2>
              <Link href={`/schools/${programme.school.slug}`} className="font-semibold text-accent-700 hover:underline">See the school →</Link>
            </div>
            <ul className="mt-8 grid gap-4 md:grid-cols-3">
              {siblings.map((sibling) => (
                <li key={sibling.slug}>
                  <Link href={`/programmes/${sibling.slug}`} className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-5 transition-colors hover:border-navy">
                    <span className="font-bold text-navy">{sibling.title}</span>
                    {sibling.shortDescription && <span className="mt-2 line-clamp-3 text-sm text-neutral-600">{sibling.shortDescription}</span>}
                    {sibling.phoneFriendly && <span className="mt-3 w-fit rounded-full bg-success-light px-2.5 py-0.5 text-xs font-semibold text-success-dark">📱 Phone-friendly</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <SoftCapture programme={course.slug} programmeTitle={course.title} />
    </>
  );
}
