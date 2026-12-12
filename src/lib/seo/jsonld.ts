/**
 * schema.org JSON-LD builders. Every entity carries a stable `@id` so search engines and AI
 * assistants can connect the organisation, its founder, its programmes and its guides.
 *
 * Rules: never output placeholder values ("{{LIKE_THIS}}"), never invent ratings or reviews,
 * and keep markup in step with what the page visibly shows (FAQ text especially).
 */
import { isPlaceholder, site } from "@/content/site";
import { FOUNDER_ID, ORG_ID, SITE_URL, WEBSITE_ID, absoluteUrl } from "@/lib/seo/site";
import { plainText, trimToLength } from "@/lib/seo/text";

export type JsonLdNode = Record<string, unknown>;

const LOGO_URL = absoluteUrl("/icon.png");

/** Wraps nodes in one `@graph` document. */
export function graph(...nodes: Array<JsonLdNode | null | undefined | false>): JsonLdNode {
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}

/** Serialises JSON-LD safely for a <script> tag (no closing-tag injection). */
export function serialiseJsonLd(data: JsonLdNode): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}

/** The organisation, published once site-wide from the root layout. */
export function organizationNode(): JsonLdNode {
  return {
    "@type": "EducationalOrganization",
    "@id": ORG_ID,
    name: site.brand,
    legalName: site.legalName,
    alternateName: "Skills Air",
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", "@id": `${SITE_URL}/#logo`, url: LOGO_URL, width: 512, height: 512, caption: site.brand },
    image: { "@id": `${SITE_URL}/#logo` },
    description: site.promise,
    slogan: "Learn job-ready tech skills without breaking the bank",
    email: site.supportEmail,
    telephone: site.whatsapp.e164,
    identifier: { "@type": "PropertyValue", propertyID: "CAC registration number (Nigeria)", value: site.cacNumber },
    address: {
      "@type": "PostalAddress",
      streetAddress: "Osifila Street, Anifowose",
      addressLocality: "Ikeja",
      addressRegion: "Lagos",
      addressCountry: "NG",
    },
    areaServed: { "@type": "Country", name: "Nigeria" },
    founder: { "@id": FOUNDER_ID },
    foundingLocation: { "@type": "Place", name: "Lagos, Nigeria" },
    knowsAbout: ["Data analysis", "Cybersecurity", "UI/UX design", "Software engineering", "Artificial intelligence", "Product management", "Digital marketing", "Content creation"],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "admissions",
        telephone: site.whatsapp.e164,
        email: site.supportEmail,
        availableLanguage: ["English"],
        areaServed: "NG",
        hoursAvailable: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "09:00", closes: "18:00" },
      },
    ],
    sameAs: site.social.map((link) => link.href),
  };
}

export function websiteNode(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: site.brand,
    alternateName: "SkillsAir.com",
    description: site.promise,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-NG",
  };
}

export function founderNode(): JsonLdNode {
  const photo = site.founder.photo;
  return {
    "@type": "Person",
    "@id": FOUNDER_ID,
    name: site.founder.name,
    jobTitle: site.founder.title,
    worksFor: { "@id": ORG_ID },
    description: site.founder.reason,
    ...(isPlaceholder(photo) ? {} : { image: absoluteUrl(photo) }),
  };
}

interface Crumb {
  name: string;
  path: string;
}

/** Home is always the first crumb; every crumb carries its URL. */
export function breadcrumbNode(pagePath: string, crumbs: Crumb[]): JsonLdNode {
  const items = [{ name: "Home", path: "/" }, ...crumbs];
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(pagePath)}#breadcrumb`,
    itemListElement: items.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, name: crumb.name, item: absoluteUrl(crumb.path) })),
  };
}

interface WebPageInput {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "CollectionPage" | "FAQPage" | "ContactPage" | "ItemPage";
  dateModified?: string | null;
  breadcrumb?: boolean;
  about?: string;
}

export function webPageNode({ path, name, description, type = "WebPage", dateModified, breadcrumb = true, about }: WebPageInput): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description: trimToLength(description, 300),
    isPartOf: { "@id": WEBSITE_ID },
    inLanguage: "en-NG",
    ...(dateModified ? { dateModified } : {}),
    ...(breadcrumb ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
    ...(about ? { about: { "@id": about } } : {}),
  };
}

export interface FaqEntry {
  question: string;
  answer: string;
}

/** FAQ markup. Only for questions the page shows, word for word. */
export function faqNodes(path: string, items: FaqEntry[]): JsonLdNode[] {
  if (!items.length) return [];
  return items.map((item, index) => ({
    "@type": "Question",
    "@id": `${absoluteUrl(path)}#faq-${index + 1}`,
    name: plainText(item.question),
    acceptedAnswer: { "@type": "Answer", text: plainText(item.answer) },
  }));
}

/** A list of links (programmes in a school, schools in the catalogue, guides). */
export function itemListNode(path: string, name: string, items: Array<{ name: string; path: string }>): JsonLdNode {
  return {
    "@type": "ItemList",
    "@id": `${absoluteUrl(path)}#list`,
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, url: absoluteUrl(item.path) })),
  };
}

export interface CourseInput {
  slug: string;
  title: string;
  description: string;
  outcomes: string[];
  requirements: string[];
  tools: string[];
  weeklyHours: number;
  durationMonths: number;
  planWeeks: number | null;
  phoneFriendly: boolean;
  schoolName: string | null;
  sections: Array<{ title: string; lessons: number }>;
  dateModified: string | null;
  imageUrl: string | null;
}

/**
 * A programme as a Course with one online, self-paced CourseInstance. Google retired Course rich
 * results in 2025, but the markup still tells search engines and AI assistants exactly what the
 * programme is. Prices are left out on purpose: the price depends on the live scholarship window.
 */
export function courseNode(input: CourseInput): JsonLdNode {
  const url = absoluteUrl(`/programmes/${input.slug}`);
  const description = trimToLength(input.description, 300);
  return {
    "@type": "Course",
    "@id": `${url}#course`,
    name: input.title,
    description,
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    provider: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    inLanguage: "en",
    educationalLevel: "Beginner",
    isAccessibleForFree: false,
    timeRequired: `P${input.durationMonths}M`,
    ...(input.imageUrl ? { image: input.imageUrl } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    ...(input.outcomes.length ? { teaches: input.outcomes } : {}),
    ...(input.requirements.length ? { coursePrerequisites: input.requirements } : { coursePrerequisites: "No prior experience needed" }),
    ...(input.tools.length || input.schoolName
      ? { about: [...(input.schoolName ? [{ "@type": "Thing", name: input.schoolName.replace(/^School of /i, "") }] : []), ...input.tools.map((tool) => ({ "@type": "Thing", name: tool }))] }
      : {}),
    educationalCredentialAwarded: {
      "@type": "EducationalOccupationalCredential",
      name: `SkillsAir ${input.title} certificate`,
      credentialCategory: "Certificate",
      recognizedBy: { "@id": ORG_ID },
    },
    ...(input.sections.length
      ? {
          syllabusSections: input.sections.slice(0, 30).map((section) => ({
            "@type": "Syllabus",
            name: section.title,
            ...(section.lessons ? { description: `${section.lessons} lesson${section.lessons === 1 ? "" : "s"}` } : {}),
          })),
        }
      : {}),
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: `PT${input.weeklyHours}H`,
      ...(input.planWeeks ? { courseSchedule: { "@type": "Schedule", repeatFrequency: "P1W", duration: `PT${input.weeklyHours}H`, repeatCount: input.planWeeks } } : {}),
      location: { "@type": "VirtualLocation", url },
      ...(input.phoneFriendly ? { description: "Can be completed on a smartphone." } : {}),
    },
  };
}

export interface ArticleInput {
  slug: string;
  title: string;
  description: string;
  datePublished: string | null;
  dateModified: string | null;
  imageUrl: string | null;
  section: string | null;
  wordCount: number;
}

export function articleNode(input: ArticleInput): JsonLdNode {
  const url = absoluteUrl(`/guides/${input.slug}`);
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: trimToLength(input.title, 110),
    description: trimToLength(input.description, 300),
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    image: input.imageUrl ?? absoluteUrl("/opengraph-image"),
    ...(input.datePublished ? { datePublished: input.datePublished } : {}),
    ...(input.dateModified ? { dateModified: input.dateModified } : {}),
    author: { "@type": "Organization", "@id": ORG_ID, name: site.brand },
    publisher: { "@id": ORG_ID },
    inLanguage: "en-NG",
    ...(input.section ? { articleSection: input.section } : {}),
    ...(input.wordCount ? { wordCount: input.wordCount } : {}),
  };
}
