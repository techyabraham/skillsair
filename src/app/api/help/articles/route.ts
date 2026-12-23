import { NextResponse } from "next/server";
import { helpArticles, helpCategories, plainText } from "@/content/help/articles";
import { SITE_URL } from "@/lib/seo/site";

/**
 * The Help Center as plain text, for Imisi (skillsair-support-agent loads it, so the chat and the
 * website always say the same thing). Public: it's the same content as /help.
 */
export const revalidate = 300;

export function GET() {
  const categories = Object.fromEntries(helpCategories.map((category) => [category.id, category.title]));
  return NextResponse.json(
    {
      updated: helpArticles.reduce((latest, article) => (article.updated > latest ? article.updated : latest), ""),
      articles: helpArticles.map((article) => ({
        slug: article.slug,
        url: `${SITE_URL}/help/${article.slug}`,
        category: categories[article.category],
        title: article.title,
        summary: article.summary,
        text: plainText(article.body),
      })),
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
