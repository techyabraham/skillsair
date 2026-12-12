import type { Metadata } from "next";
import { metaDescription } from "@/lib/seo/text";

interface PageMetadataInput {
  /** Page title without the " | SkillsAir" suffix (the root layout's template adds it). */
  title: string;
  description: string;
  /** Site path, e.g. "/schools". Becomes the canonical and og:url. */
  path: string;
  /** "article" for guides; "website" otherwise. */
  type?: "website" | "article";
  /** Absolute title: skip the layout template (for titles that already name SkillsAir). */
  absoluteTitle?: boolean;
  noindex?: boolean;
  /** The page's segment has its own opengraph-image.tsx / twitter-image.tsx: don't set the default. */
  ownImage?: boolean;
  publishedTime?: string | null;
  modifiedTime?: string | null;
}

/** The site-wide share image (src/app/opengraph-image.tsx). */
const DEFAULT_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "SkillsAir: affordable, job-ready tech training for young Africans" };

/**
 * Metadata for a public page: canonical, Open Graph and a large Twitter card.
 * A page's `openGraph`/`twitter` objects replace (not merge with) the layout's, which would drop
 * the inherited share image, so the default image is set here. Segments with their own
 * `opengraph-image.tsx` / `twitter-image.tsx` (programmes, schools, guides) override it.
 */
export function pageMetadata({ title, description, path, type = "website", absoluteTitle, noindex, ownImage, publishedTime, modifiedTime }: PageMetadataInput): Metadata {
  const desc = metaDescription(description);
  const shareTitle = absoluteTitle || /SkillsAir/.test(title) ? title : `${title} | SkillsAir`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      title: shareTitle,
      description: desc,
      siteName: "SkillsAir",
      locale: "en_NG",
      ...(ownImage ? {} : { images: [DEFAULT_IMAGE] }),
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: shareTitle, description: desc, ...(ownImage ? {} : { images: [DEFAULT_IMAGE.url] }) },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/** For sign-in, checkout and other private pages: never indexed. */
export const privatePage: Pick<Metadata, "robots"> = { robots: { index: false, follow: false } };
