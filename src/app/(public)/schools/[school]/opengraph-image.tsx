import { getSchools } from "@/lib/catalog";
import { OG_SIZE, ogImage } from "@/lib/seo/og-image";

export const runtime = "edge";
export const revalidate = 3600;
export const alt = "SkillsAir school";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function SchoolOgImage({ params }: { params: { school: string } }) {
  const school = (await getSchools().catch(() => [])).find((item) => item.slug === params.school);
  if (!school) return ogImage({ title: "Tech schools for young Africans", facts: ["Start from zero", "Verifiable certificate"] });
  const count = school.programmes.length;
  return ogImage({
    eyebrow: count ? `${count} programme${count === 1 ? "" : "s"}` : "Coming soon",
    title: school.name,
    facts: ["Start from zero", "Verifiable certificate", "Internship access"],
  });
}
