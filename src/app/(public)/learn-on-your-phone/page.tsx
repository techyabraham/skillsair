import type { Metadata } from "next";
import Link from "next/link";
import { Section } from "@/components/marketing/Section";
import { FAQAccordion } from "@/components/marketing/FAQAccordion";
import { PrimaryCTA } from "@/components/marketing/PrimaryCTA";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqs } from "@/content/faq";
import { site } from "@/content/site";
import { getSchools, type ProgrammeSummary, type SchoolSummary } from "@/lib/catalog";
import { breadcrumbNode, faqNodes, graph, itemListNode, webPageNode } from "@/lib/seo/jsonld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/seo/site";

export const revalidate = 600;

const PATH = "/learn-on-your-phone";
const TITLE = "Learn Tech Skills on Your Phone";
const DESCRIPTION =
  "No laptop yet? These SkillsAir programmes work fully on a smartphone: short lessons, real projects and a verifiable certificate. See which ones, and what you need.";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const STEPS = [
  { title: "Pick a phone-friendly programme", body: "Look for the 📱 badge. Those programmes can be finished on a smartphone from the first lesson to the certificate." },
  { title: "Add SkillsAir to your home screen", body: "After you sign in, your browser offers to install the SkillsAir app. It opens straight on today's lessons, like any other app." },
  { title: "Learn in short sessions", body: `Lessons are short, so they fit a bus ride or a lunch break. About ${site.programme.weeklyHours} hours a week is enough.` },
  { title: "Build work you can show", body: "Each programme page lists the projects you'll build, so you finish with proof of your skill, not just a certificate." },
];

export default async function LearnOnYourPhonePage() {
  const schools = await getSchools().catch((): SchoolSummary[] => []);
  const seen = new Set<string>();
  const phoneProgrammes: Array<ProgrammeSummary & { school: string }> = [];
  for (const school of schools) {
    for (const programme of school.programmes) {
      if (!programme.phoneFriendly || seen.has(programme.slug)) continue;
      seen.add(programme.slug);
      phoneProgrammes.push({ ...programme, school: school.name });
    }
  }
  const pageFaqs = faqs.filter((faq) => ["phone", "beginner", "how-long", "certificate", "why-cheap"].includes(faq.id));
  const crumbs = [{ name: "Learn on your phone", path: PATH }];

  return (
    <>
      <JsonLd
        data={graph(
          webPageNode({ path: PATH, name: TITLE, description: DESCRIPTION }),
          breadcrumbNode(PATH, crumbs),
          phoneProgrammes.length ? itemListNode(PATH, "Phone-friendly SkillsAir programmes", phoneProgrammes.map((programme) => ({ name: programme.title, path: `/programmes/${programme.slug}` }))) : null,
          { "@type": "FAQPage", "@id": `${absoluteUrl(PATH)}#faq`, mainEntity: faqNodes(PATH, pageFaqs) },
        )}
      />
      <section className="bg-white pb-12 pt-10 md:pb-16 md:pt-14">
        <div className="container-wide">
          <Breadcrumbs crumbs={crumbs} />
          <div className="mt-6 max-w-3xl">
            <p className="eyebrow">📱 Phone-friendly learning</p>
            <h1 className="mt-3 text-[2.125rem] font-bold leading-[1.06] tracking-[-0.02em] text-navy md:text-[3.25rem]">Learn a tech skill with just your phone</h1>
            <p className="mt-4 text-lg text-neutral-700">
              You don&apos;t need a laptop to start. {phoneProgrammes.length > 0 ? `${phoneProgrammes.length} SkillsAir programme${phoneProgrammes.length === 1 ? "" : "s"} can be finished` : "Some SkillsAir programmes can be finished"} entirely on a smartphone,
              with the same verifiable certificate and internship access as every other programme.
            </p>
          </div>
        </div>
      </section>

      <Section tone="muted" title="Programmes you can finish on a phone">
        {phoneProgrammes.length ? (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {phoneProgrammes.map((programme) => (
              <li key={programme.slug}>
                <Link href={`/programmes/${programme.slug}`} className="flex h-full flex-col rounded-2xl border border-neutral-200 bg-white p-6 transition-colors hover:border-navy">
                  <span className="text-sm font-medium text-neutral-500">{programme.school}</span>
                  <span className="mt-1 text-lg font-bold text-navy">{programme.title}</span>
                  {programme.shortDescription && <span className="mt-2 line-clamp-3 text-neutral-600">{programme.shortDescription}</span>}
                  <span className="mt-4 w-fit rounded-full bg-success-light px-2.5 py-0.5 text-xs font-semibold text-success-dark">📱 Phone-friendly</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-neutral-700">
            See the <Link href="/schools" className="font-semibold text-accent-700 hover:underline">schools</Link>: each programme says whether it works on a phone.
          </p>
        )}
        <p className="mt-6 text-neutral-700">
          Other programmes need a laptop for some lessons. Each programme page lists exactly what you&apos;ll need.
        </p>
      </Section>

      <Section title="How learning on your phone works">
        <ol className="grid gap-4 md:grid-cols-2">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-neutral-200 p-6">
              <p className="text-sm font-semibold text-accent-700">Step {index + 1}</p>
              <p className="mt-1 text-lg font-bold text-navy">{step.title}</p>
              <p className="mt-2 text-neutral-700">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <PrimaryCTA href="/apply">Apply free in 60 seconds →</PrimaryCTA>
        </div>
      </Section>

      <Section tone="muted" title="Questions about learning on a phone">
        <div className="max-w-3xl"><FAQAccordion items={pageFaqs} /></div>
      </Section>
    </>
  );
}
