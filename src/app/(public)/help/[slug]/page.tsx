import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { helpArticle, helpArticles, helpCategories, plainText } from "@/content/help/articles";
import { Prose } from "@/components/content/Prose";
import { ChatButton } from "@/components/support/ChatLink";
import { site } from "@/content/site";
import { SITE_URL } from "@/lib/seo/site";

export function generateStaticParams() {
  return helpArticles.map((article) => ({ slug: article.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const article = helpArticle(params.slug);
  if (!article) return {};
  return { title: `${article.title} | Help Center`, description: article.summary, alternates: { canonical: `/help/${article.slug}` } };
}

export default function HelpArticlePage({ params }: { params: { slug: string } }) {
  const article = helpArticle(params.slug);
  if (!article) notFound();
  const category = helpCategories.find((item) => item.id === article.category)!;
  const related = (article.related ?? []).map((slug) => helpArticle(slug)).filter(Boolean);
  const siblings = helpArticles.filter((item) => item.category === article.category && item.slug !== article.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [{ "@type": "Question", name: article.title, acceptedAnswer: { "@type": "Answer", text: plainText(article.body) } }],
    url: `${SITE_URL}/help/${article.slug}`,
  };

  return (
    <div className="bg-neutral-50">
      <div className="container-wide grid gap-8 py-10 md:py-14 lg:grid-cols-[1fr_280px]">
        <article className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 md:p-10">
          <nav aria-label="Breadcrumb" className="text-sm text-neutral-500">
            <Link href="/help" className="hover:text-primary-800 hover:underline">Help Center</Link>
            <span aria-hidden="true"> / </span>
            <Link href={`/help#${category.id}`} className="hover:text-primary-800 hover:underline">{category.title}</Link>
          </nav>
          <h1 className="mt-3 font-heading text-[1.75rem] font-extrabold leading-tight text-neutral-900 md:text-[2.25rem]">{article.title}</h1>
          <p className="mt-3 text-lg text-neutral-600">{article.summary}</p>
          <div className="mt-6 border-t border-neutral-100 pt-6">
            <Prose body={article.body} idPrefix={article.slug} />
          </div>
          <div className="mt-10 flex flex-col gap-3 rounded-2xl bg-primary-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-neutral-800">Didn&apos;t answer your question? {site.advisor.name} replies straight away.</p>
            <ChatButton className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-primary-800 px-5 font-semibold text-white hover:bg-primary-900">
              Chat with {site.advisor.name}
            </ChatButton>
          </div>
          <p className="mt-6 text-xs text-neutral-400">Updated {new Date(article.updated).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</p>
        </article>

        <aside className="space-y-6">
          {related.length > 0 && (
            <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-neutral-200">
              <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Related</h2>
              <ul className="mt-3 space-y-2">
                {related.map((item) => (
                  <li key={item!.slug}><Link href={`/help/${item!.slug}`} className="text-[15px] text-neutral-800 hover:text-primary-800 hover:underline">{item!.title}</Link></li>
                ))}
              </ul>
            </section>
          )}
          <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-neutral-200">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">More in {category.title}</h2>
            <ul className="mt-3 space-y-2">
              {siblings.map((item) => (
                <li key={item.slug}><Link href={`/help/${item.slug}`} className="text-[15px] text-neutral-800 hover:text-primary-800 hover:underline">{item.title}</Link></li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
