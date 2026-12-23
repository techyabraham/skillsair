import type { Metadata } from "next";
import Link from "next/link";
import { helpArticles, helpCategories, plainText } from "@/content/help/articles";
import { HelpSearch } from "@/components/help/HelpSearch";
import { ChatButton } from "@/components/support/ChatLink";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Help Center",
  description: "Answers about SkillsAir programmes, prices and payments, learning, certificates and your account.",
  alternates: { canonical: "/help" },
};

const POPULAR = ["access-scholarship", "payment-failed", "phone-or-laptop", "certificate", "how-learning-works", "is-skillsair-legit"];

export default function HelpCenterPage() {
  const searchItems = helpArticles.map((article) => ({
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    category: article.category,
    haystack: [article.title, article.summary, ...(article.keywords ?? []), plainText(article.body)].join(" ").toLowerCase(),
  }));
  const popular = POPULAR.map((slug) => helpArticles.find((article) => article.slug === slug)).filter(Boolean);

  return (
    <div className="bg-neutral-50">
      <section className="bg-primary-800 px-4 pb-16 pt-12 text-center text-white md:pt-16">
        <p className="text-sm font-semibold uppercase tracking-wider text-white/70">Help Center</p>
        <h1 className="mt-2 font-heading text-[2rem] font-extrabold !text-white md:text-[2.75rem]">How can we help?</h1>
        <p className="mx-auto mt-2 max-w-xl text-white/85">Search the answers, or chat with {site.advisor.name}: it replies straight away, day or night.</p>
        <HelpSearch items={searchItems} />
      </section>

      <div className="container-wide -mt-8 pb-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {helpCategories.map((category) => {
            const articles = helpArticles.filter((article) => article.category === category.id);
            return (
              <section key={category.id} id={category.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-neutral-200">
                <h2 className="font-heading text-lg font-bold text-neutral-900">{category.title}</h2>
                <p className="mt-1 text-sm text-neutral-600">{category.blurb}</p>
                <ul className="mt-4 space-y-2">
                  {articles.map((article) => (
                    <li key={article.slug}>
                      <Link href={`/help/${article.slug}`} className="group flex items-start gap-2 text-[15px] text-neutral-800 hover:text-primary-800">
                        <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary-300 group-hover:bg-primary-700" />
                        <span className="underline-offset-2 group-hover:underline">{article.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        <section className="mt-10">
          <h2 className="font-heading text-xl font-bold text-neutral-900">Popular questions</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {popular.map((article) => (
              <Link key={article!.slug} href={`/help/${article!.slug}`} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-200 hover:ring-primary-300">
                <span className="block font-semibold text-neutral-900">{article!.title}</span>
                <span className="mt-1 block text-sm text-neutral-600">{article!.summary}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-10 flex flex-col items-start gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-neutral-200 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-neutral-900">Still need help?</h2>
            <p className="mt-1 text-neutral-600">{site.advisor.name} answers in seconds, and a colleague can join whenever you need one.</p>
          </div>
          <ChatButton className="inline-flex min-h-12 items-center rounded-xl bg-primary-800 px-6 font-semibold text-white hover:bg-primary-900">
            Chat with {site.advisor.name}
          </ChatButton>
        </section>

        <p className="mt-8 text-sm text-neutral-500">
          Policies: <Link className="underline" href="/privacy">Privacy</Link> · <Link className="underline" href="/terms">Terms</Link> · <Link className="underline" href="/refunds">Refunds</Link> · <Link className="underline" href="/cookies">Cookies</Link>
        </p>
      </div>
    </div>
  );
}
