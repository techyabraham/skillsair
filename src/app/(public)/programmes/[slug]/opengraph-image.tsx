import { getProgramme } from "@/lib/programme";
import { site } from "@/content/site";
import { OG_SIZE, ogImage } from "@/lib/seo/og-image";

// Generated share image for each programme page (1200 × 630), refreshed with the page. Edge runtime:
// next/og on the Node runtime cannot load its bundled font on Windows dev machines (Next 14).
export const runtime = "edge";
export const revalidate = 3600;
export const alt = "SkillsAir programme";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function ProgrammeOgImage({ params }: { params: { slug: string } }) {
  const result = await getProgramme(params.slug);
  if (result.status !== "ok") return ogImage({ title: "Job-ready tech skills, without breaking the bank", facts: ["Start from zero", "Verifiable certificate"] });
  const { programme } = result;
  return ogImage({
    eyebrow: programme.school?.name ?? "Programme",
    title: programme.course.title,
    facts: [site.programme.format, `~${programme.weeklyHours} hrs a week`, programme.phoneFriendly ? "Phone-friendly" : "Verifiable certificate"],
  });
}
