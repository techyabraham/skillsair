import { getGuide } from "@/lib/guides";
import { OG_SIZE, ogImage } from "@/lib/seo/og-image";

export const runtime = "edge";
export const revalidate = 3600;
export const alt = "SkillsAir guide";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function GuideOgImage({ params }: { params: { slug: string } }) {
  const result = await getGuide(params.slug);
  if (result.status !== "ok") return ogImage({ eyebrow: "Guides", title: "Tech career guides for young Africans" });
  return ogImage({ eyebrow: result.guide.schools[0]?.name ?? "SkillsAir guide", title: result.guide.title, facts: ["Free guide"] });
}
