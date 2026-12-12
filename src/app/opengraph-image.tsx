import { OG_SIZE, ogImage } from "@/lib/seo/og-image";

// The default share image for every page without its own (home, about, FAQ, scholarship...).
export const runtime = "edge";
export const alt = "SkillsAir: affordable, job-ready tech training for young Africans";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function DefaultOgImage() {
  return ogImage({
    eyebrow: "Affordable tech training for young Africans",
    title: "Learn a tech skill employers pay for",
    facts: ["Start from zero", "Verifiable certificate", "Internship access"],
  });
}
