import { BACKEND_ORIGIN, backendUrl } from "@/lib/backend-api";
import type { LexicalNode } from "@/lib/cms-pages";
import { isStagingBuild } from "@/lib/seo/site";

/**
 * Guides (the content hub at /guides) come from the backend `posts` collection, written and
 * published by the team in Studio. The public API returns published posts only. Staging builds
 * also show drafts, so a guide can be read on staging.skillsair.com before it goes live.
 */

export interface GuideSchool {
  name: string;
  slug: string;
}

export interface GuideSummary {
  slug: string;
  title: string;
  excerpt: string;
  imageUrl: string | null;
  imageAlt: string;
  schools: GuideSchool[];
  publishedAt: string | null;
  updatedAt: string | null;
  draft: boolean;
}

export interface Guide extends GuideSummary {
  content: { root?: LexicalNode } | null;
}

export type GuideResult = { status: "ok"; guide: Guide } | { status: "missing" } | { status: "unavailable" };

type Raw = Record<string, unknown>;

const asRecord = (value: unknown): Raw => (value && typeof value === "object" ? (value as Raw) : {});
const asText = (value: unknown): string => (typeof value === "string" ? value : "");

/** Media URLs may be relative to the backend ("/api/media/file/x.jpg"); make them absolute. */
function mediaUrl(value: unknown): string | null {
  const url = asText(asRecord(value).url);
  if (!url) return null;
  if (/^https:\/\//i.test(url)) return url;
  if (url.startsWith("/")) return `${BACKEND_ORIGIN}${url}`;
  return null;
}

function mapGuide(value: unknown): Guide | null {
  const raw = asRecord(value);
  const slug = asText(raw.slug);
  const title = asText(raw.title);
  if (!slug || !title) return null;
  const schools = (Array.isArray(raw.categories) ? raw.categories : [])
    .map(asRecord)
    .map((category) => ({ name: asText(category.name), slug: asText(category.slug) }))
    .filter((school) => school.name && school.slug);
  const image = asRecord(raw.featuredImage);
  const content = asRecord(raw.content);
  return {
    slug,
    title,
    excerpt: asText(raw.excerpt),
    imageUrl: mediaUrl(image),
    imageAlt: asText(image.alt) || title,
    schools,
    publishedAt: asText(raw.publishedAt) || asText(raw.createdAt) || null,
    updatedAt: asText(raw.updatedAt) || null,
    draft: raw.status !== "published",
    content: content.root ? (content as { root?: LexicalNode }) : null,
  };
}

function statusFilter(query: URLSearchParams): void {
  // Production shows published guides only. Staging previews drafts too (the backend still decides
  // what an anonymous request may read, so drafts appear there only if the API returns them).
  if (!isStagingBuild) query.set("where[status][equals]", "published");
}

async function fetchPosts(query: URLSearchParams): Promise<Raw[] | null> {
  try {
    const response = await fetch(backendUrl(`posts?${query}`), {
      headers: { Accept: "application/json", "User-Agent": "SkillsAir-Frontend/1.0" },
      next: { revalidate: 600, tags: ["guides"] },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { docs?: Raw[] };
    return payload.docs ?? [];
  } catch {
    return null;
  }
}

/** Every published guide, newest first (without bodies). Empty when the backend is unreachable. */
export async function getGuides(): Promise<GuideSummary[]> {
  const query = new URLSearchParams({ limit: "200", depth: "1", sort: "-publishedAt" });
  statusFilter(query);
  const docs = await fetchPosts(query);
  return (docs ?? [])
    .map(mapGuide)
    .filter((guide): guide is Guide => Boolean(guide))
    .map((guide) => ({ ...guide, content: undefined }) as GuideSummary);
}

export async function getGuide(slug: string): Promise<GuideResult> {
  if (!/^[a-z0-9-]{1,200}$/.test(slug)) return { status: "missing" };
  const query = new URLSearchParams({ limit: "1", depth: "1", "where[slug][equals]": slug });
  statusFilter(query);
  const docs = await fetchPosts(query);
  if (docs === null) return { status: "unavailable" };
  const guide = docs[0] ? mapGuide(docs[0]) : null;
  return guide ? { status: "ok", guide } : { status: "missing" };
}

/** Plain text of a Lexical document (for word counts and reading time). */
export function lexicalText(node: LexicalNode | undefined): string {
  if (!node) return "";
  const own = typeof node.text === "string" ? node.text : "";
  return [own, ...(node.children ?? []).map(lexicalText)].join(" ").replace(/\s+/g, " ").trim();
}

/** The H2 headings of a guide, for its table of contents (with the ids the renderer gives them). */
export function lexicalHeadings(root: LexicalNode | undefined): Array<{ id: string; text: string }> {
  return (root?.children ?? [])
    .filter((node) => node.type === "heading" && (node.tag === "h2" || node.tag === "h1"))
    .map((node) => {
      const text = lexicalText(node);
      return { id: headingId(text), text };
    })
    .filter((heading) => heading.text);
}

export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
