import Link from "next/link";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/metadata";
import { Section } from "@/components/marketing/Section";
import { FAQAccordion } from "@/components/marketing/FAQAccordion";
import { PrimaryCTA } from "@/components/marketing/PrimaryCTA";
import { ChatTextLink } from "@/components/support/ChatLink";
import { site } from "@/content/site";
import { faqs } from "@/content/faq";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbNode, faqNodes, graph, webPageNode } from "@/lib/seo/jsonld";

export const metadata: Metadata = pageMetadata({
  title: "FAQ: Price, Phone Learning and Certificates",
  description: "Why is the scholarship so much cheaper? Can I learn on my phone? Will you get me a job? Straight answers about SkillsAir.",
  path: "/faq",
});

const GROUPS: Array<{ title: string; ids: string[] }> = [
  { title: "Price and trust", ids: ["why-cheap", "legit", "after-deadline", "someone-else-pays", "debited", "refunds"] },
  { title: "Learning", ids: ["beginner", "phone", "how-long", "start", "cohort"] },
  { title: "Certificate and what comes after", ids: ["certificate", "job", "extras", "laptop"] },
];

export default function FaqPage() {
  // Every question in the markup is on the page (GROUPS covers them all).
  const shown = faqs.filter((faq) => GROUPS.some((group) => group.ids.includes(faq.id)));
  const structuredData = graph(
    { ...webPageNode({ path: "/faq", name: "SkillsAir FAQ", description: "Straight answers about SkillsAir: price, phone learning, certificates and internships.", type: "FAQPage" }), mainEntity: faqNodes("/faq", shown) },
    breadcrumbNode("/faq", [{ name: "FAQ", path: "/faq" }]),
  );
  return (
    <>
      <JsonLd data={structuredData} />
      <Section level={1}
        title={<>Questions, answered straight</>} intro={<p>If yours isn&apos;t here, see the <Link href="/help" className="font-medium text-primary-800 underline">Help Center</Link> or ask {site.advisor.name} in the chat. You&apos;ll get an answer straight away, day or night.</p>}>
        <div className="max-w-3xl space-y-10">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="mb-4 text-xl font-heading font-bold text-neutral-900">{group.title}</h2>
              <FAQAccordion items={faqs.filter((faq) => group.ids.includes(faq.id))} />
            </div>
          ))}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <PrimaryCTA href="/apply" block>Apply for a scholarship seat →</PrimaryCTA>
            <ChatTextLink />
          </div>
        </div>
      </Section>
    </>
  );
}
