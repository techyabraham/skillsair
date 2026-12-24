import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeContent } from "@/components/marketing/HomeContent";
import { EXPERIMENTS, type Assignments } from "@/lib/experiments";

/**
 * The home page for an ad landing (?utm_content=<school slug>), with that school's promise in
 * the hero. Rendered per visit, as before; its data still comes from the 5-minute cache.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "SkillsAir: Affordable Tech Training for Young Africans" },
  alternates: { canonical: "/" },
};

export default function HomeAdLandingPage({ params }: { params: { cta: string; school: string } }) {
  if (!(EXPERIMENTS.cta as readonly string[]).includes(params.cta)) notFound();
  return <HomeContent cta={params.cta as Assignments["cta"]} adSchoolSlug={params.school} />;
}
