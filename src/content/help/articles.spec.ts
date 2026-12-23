import { describe, expect, it } from "vitest";
import { helpArticles, helpCategories, plainText } from "./articles";
import { legalDocs } from "../legal/documents";

describe("help center", () => {
  it("has unique slugs, a category for each article and working related links", () => {
    const slugs = helpArticles.map((article) => article.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const article of helpArticles) {
      expect(helpCategories.some((category) => category.id === article.category)).toBe(true);
      for (const related of article.related ?? []) expect(slugs).toContain(related);
      expect(article.body).not.toMatch(/\{\w+\}/); // every token filled
    }
  });

  it("links only to help articles that exist", () => {
    const slugs = new Set(helpArticles.map((article) => article.slug));
    const bodies = [...helpArticles.map((article) => article.body), ...Object.values(legalDocs).flatMap((doc) => doc.sections.map((section) => section.body))];
    for (const body of bodies) {
      const pattern = /\]\(\/help\/([a-z0-9-]+)\)/g;
      let match: RegExpExecArray | null;
      while ((match = pattern.exec(body))) expect(slugs.has(match[1]!)).toBe(true);
    }
  });

  it("never states a scholarship price or promises a job", () => {
    for (const article of helpArticles) {
      const text = plainText(article.body).toLowerCase();
      expect(text).not.toMatch(/₦2,?[05]00\b|₦3,?000\b/);
      expect(text).not.toMatch(/we guarantee|guaranteed (job|internship)|we will get you a job/);
    }
  });

  it("turns links into plain text for Imisi", () => {
    expect(plainText("See [the refund policy](/refunds) and **this**.", "https://skillsair.com")).toBe("See the refund policy (https://skillsair.com/refunds) and this.");
  });
});
