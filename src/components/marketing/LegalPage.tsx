import Link from "next/link";
import { getPublishedPage } from "@/lib/cms-pages";
import { RichText } from "@/components/marketing/RichText";
import { Prose } from "@/components/content/Prose";
import { CookieSettingsButton } from "@/components/marketing/CookieSettingsButton";
import { ChatButton } from "@/components/support/ChatLink";
import { formatDate } from "@/lib/utils";
import { site } from "@/content/site";
import { legalDocs, type LegalDoc } from "@/content/legal/documents";

const OTHERS: Array<{ slug: LegalDoc["slug"]; label: string }> = [
  { slug: "privacy", label: "Privacy" },
  { slug: "terms", label: "Terms" },
  { slug: "refunds", label: "Refunds" },
  { slug: "cookies", label: "Cookies" },
];

function Frame({ title, updated, intro, children, slug }: { title: string; updated: string; intro?: string; children: React.ReactNode; slug: string }) {
  return (
    <div className="bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="container-wide py-10 md:py-14">
          <nav aria-label="Policies" className="flex flex-wrap gap-2 text-sm">
            {OTHERS.map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                aria-current={item.slug === slug ? "page" : undefined}
                className={item.slug === slug ? "rounded-full bg-primary-800 px-3 py-1 font-semibold text-white" : "rounded-full bg-neutral-100 px-3 py-1 text-neutral-700 hover:bg-neutral-200"}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <h1 className="mt-6 font-heading text-[2rem] font-extrabold text-neutral-900 md:text-[2.75rem]">{title}</h1>
          <p className="mt-2 text-sm text-neutral-500">Last updated {updated}</p>
          {intro && <p className="mt-4 max-w-3xl text-lg leading-relaxed text-neutral-700">{intro}</p>}
        </div>
      </header>
      {children}
    </div>
  );
}

function ContactCard({ slug }: { slug: string }) {
  return (
    <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200">
      <h2 className="font-heading text-lg font-bold text-neutral-900">Questions about this {slug === "terms" ? "agreement" : "policy"}?</h2>
      <p className="mt-2 text-neutral-700">
        Chat with {site.advisor.name} on this site, or email{" "}
        <a href={`mailto:${site.supportEmail}`} className="font-medium text-primary-800 underline">{site.supportEmail}</a>.{" "}
        {site.legalName}, {site.cacNumber}, Osifila Street, Anifowose, Ikeja, Lagos.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <ChatButton className="inline-flex min-h-11 items-center rounded-xl bg-primary-800 px-5 font-semibold text-white hover:bg-primary-900">Chat with {site.advisor.name}</ChatButton>
        {slug === "cookies" && <CookieSettingsButton />}
        <Link href="/help" className="inline-flex min-h-11 items-center rounded-xl px-3 font-semibold text-primary-800 underline-offset-2 hover:underline">Help Center</Link>
      </div>
    </section>
  );
}

function BuiltIn({ doc }: { doc: LegalDoc }) {
  const updated = new Date(doc.updated).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" });
  return (
    <Frame title={doc.title} updated={updated} intro={doc.intro} slug={doc.slug}>
      <div className="container-wide grid gap-10 py-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">On this page</p>
            <ol className="mt-3 space-y-2 border-l border-neutral-200 text-sm">
              {doc.sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="-ml-px block border-l-2 border-transparent pl-3 text-neutral-600 hover:border-primary-700 hover:text-primary-800">
                    {index + 1}. {section.heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <div className="min-w-0 max-w-3xl">
          <section aria-labelledby="short-version" className="rounded-2xl border border-primary-100 bg-primary-50 p-6">
            <h2 id="short-version" className="font-heading text-lg font-bold text-primary-900">The short version</h2>
            <ul className="mt-3 space-y-2">
              {doc.summary.map((point) => (
                <li key={point} className="flex gap-3 text-[15px] leading-relaxed text-neutral-800">
                  <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-primary-700" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-neutral-600">The full details below are what apply.</p>
          </section>

          <details className="mt-6 rounded-2xl bg-white p-4 ring-1 ring-neutral-200 lg:hidden">
            <summary className="cursor-pointer font-semibold text-neutral-900">On this page</summary>
            <ol className="mt-3 space-y-2 text-sm">
              {doc.sections.map((section, index) => (
                <li key={section.id}><a href={`#${section.id}`} className="text-primary-800 underline-offset-2 hover:underline">{index + 1}. {section.heading}</a></li>
              ))}
            </ol>
          </details>

          {doc.sections.map((section, index) => (
            <section key={section.id} id={section.id} className="mt-10 scroll-mt-24">
              <h2 className="font-heading text-xl font-bold text-neutral-900 md:text-2xl">
                <span className="mr-2 text-primary-700">{index + 1}.</span>
                {section.heading}
              </h2>
              <div className="mt-4">
                <Prose body={section.body} idPrefix={section.id} />
              </div>
            </section>
          ))}
          <ContactCard slug={doc.slug} />
        </div>
      </div>
    </Frame>
  );
}

/**
 * Privacy, terms, refunds and cookies. A page published in Studio (`pages` collection, same slug)
 * is shown when there is one; otherwise the built-in text in src/content/legal/documents.ts.
 */
export async function LegalPage({ slug, fallbackTitle }: { slug: string; fallbackTitle: string }) {
  const result = await getPublishedPage(slug);
  if (result.status === "published") {
    return (
      <Frame title={result.page.title || fallbackTitle} updated={formatDate(result.page.updatedAt)} slug={slug}>
        <div className="container-wide py-10">
          <div className="max-w-3xl rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 md:p-10">
            <RichText root={result.page.content?.root} />
          </div>
          <div className="max-w-3xl"><ContactCard slug={slug} /></div>
        </div>
      </Frame>
    );
  }
  const doc = legalDocs[slug as LegalDoc["slug"]];
  if (doc) return <BuiltIn doc={doc} />;
  return (
    <Frame title={fallbackTitle} updated="" slug={slug}>
      <div className="container-wide py-10">
        <p className="max-w-2xl rounded-2xl border border-neutral-200 bg-white p-6 text-neutral-700">
          This page is being updated. Email <a href={`mailto:${site.supportEmail}`} className="font-medium text-primary-800 underline">{site.supportEmail}</a> for a copy.
        </p>
      </div>
    </Frame>
  );
}
