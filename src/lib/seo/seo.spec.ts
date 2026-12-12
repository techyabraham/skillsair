import { describe, expect, it } from "vitest";
import { firstThatFits, metaDescription, readingMinutes, trimToLength } from "@/lib/seo/text";
import { breadcrumbNode, courseNode, faqNodes, graph, organizationNode, serialiseJsonLd } from "@/lib/seo/jsonld";
import { isNonProductionHost } from "@/lib/seo/site";
import { searchSource } from "@/lib/seo/referrer";
import { pageMetadata } from "@/lib/seo/metadata";

describe("text helpers", () => {
  it("keeps short text as it is", () => {
    expect(metaDescription("Learn data analysis.")).toBe("Learn data analysis.");
  });

  it("cuts long text at a word boundary, within the limit", () => {
    const long = "Learn data analysis online in three months with short lessons, real projects and a verifiable certificate, then unlock internship access with partner firms across Nigeria.";
    const out = trimToLength(long, 155);
    expect(out.length).toBeLessThanOrEqual(155);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\s…$/);
    expect(long.startsWith(out.slice(0, -1))).toBe(true);
  });

  it("strips tags and collapses spaces", () => {
    expect(metaDescription("<p>Hello   <b>world</b></p>")).toBe("Hello world");
  });

  it("picks the first title that fits", () => {
    expect(firstThatFits(["Website Development (Full Stack) Course Online in Nigeria", "Website Development (Full Stack) Course in Nigeria", "Website Development (Full Stack) Course"], 48)).toBe("Website Development (Full Stack) Course");
    expect(firstThatFits(["Data Analysis Course Online in Nigeria"], 48)).toBe("Data Analysis Course Online in Nigeria");
  });

  it("estimates reading time", () => {
    expect(readingMinutes("word ".repeat(1000))).toBe(5);
    expect(readingMinutes("")).toBe(1);
  });
});

describe("JSON-LD", () => {
  it("never outputs placeholder values", () => {
    const json = JSON.stringify(graph(organizationNode()));
    expect(json).not.toContain("{{");
  });

  it("escapes characters that could close the script tag", () => {
    const out = serialiseJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
  });

  it("starts breadcrumbs at Home with absolute URLs", () => {
    const node = breadcrumbNode("/schools/school-of-data", [{ name: "Schools", path: "/schools" }, { name: "School of Data", path: "/schools/school-of-data" }]);
    const items = node.itemListElement as Array<{ name: string; item: string; position: number }>;
    expect(items[0]).toMatchObject({ name: "Home", position: 1 });
    expect(items.every((item) => item.item.startsWith("https://"))).toBe(true);
  });

  it("builds a Course with an online instance and no price", () => {
    const node = courseNode({
      slug: "data-analysis",
      title: "Data Analysis",
      description: "Learn data analysis.",
      outcomes: ["Clean data in Excel"],
      requirements: [],
      tools: ["Excel"],
      weeklyHours: 8,
      durationMonths: 3,
      planWeeks: 12,
      phoneFriendly: false,
      schoolName: "School of Data",
      sections: [{ title: "Getting started", lessons: 4 }],
      dateModified: null,
      imageUrl: null,
    });
    expect(node["@type"]).toBe("Course");
    expect(node).not.toHaveProperty("offers");
    expect(node.hasCourseInstance).toMatchObject({ courseMode: "Online", courseWorkload: "PT8H" });
    expect(node.syllabusSections).toHaveLength(1);
  });

  it("FAQ text is plain", () => {
    expect(faqNodes("/faq", [{ question: "<b>Is it legit?</b>", answer: "Yes." }])[0]).toMatchObject({ name: "Is it legit?" });
  });
});

describe("metadata", () => {
  it("sets a canonical, a large card and a trimmed description", () => {
    const meta = pageMetadata({ title: "Guides", description: "x ".repeat(200), path: "/guides" });
    expect(meta.alternates?.canonical).toBe("/guides");
    expect((meta.twitter as { card?: string }).card).toBe("summary_large_image");
    expect((meta.description ?? "").length).toBeLessThanOrEqual(155);
  });
});

describe("hosts and referrers", () => {
  it("flags staging and preview hosts only", () => {
    expect(isNonProductionHost("staging.skillsair.com")).toBe(true);
    expect(isNonProductionHost("preview.skillsair.com")).toBe(true);
    expect(isNonProductionHost("abc123.62.171.145.84.sslip.io")).toBe(true);
    expect(isNonProductionHost("skillsair.com")).toBe(false);
    expect(isNonProductionHost("www.skillsair.com")).toBe(false);
    expect(isNonProductionHost("ambassador.skillsair.com")).toBe(false);
    expect(isNonProductionHost(null)).toBe(false);
  });

  it("names search engines and AI assistants", () => {
    expect(searchSource("https://www.google.com.ng/")).toEqual({ name: "google", kind: "search" });
    expect(searchSource("https://chatgpt.com/")).toEqual({ name: "chatgpt", kind: "ai" });
    expect(searchSource("https://www.perplexity.ai/search")).toEqual({ name: "perplexity", kind: "ai" });
    expect(searchSource("https://gemini.google.com/app")).toEqual({ name: "gemini", kind: "ai" });
    expect(searchSource("https://instagram.com/")).toBeNull();
    expect(searchSource("not a url")).toBeNull();
  });
});
