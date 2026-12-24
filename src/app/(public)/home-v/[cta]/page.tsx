import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeContent } from "@/components/marketing/HomeContent";
import { EXPERIMENTS, type Assignments } from "@/lib/experiments";

/**
 * The home page for one A/B variant. The middleware rewrites "/" here, so visitors still see
 * skillsair.com/ in the address bar. One cached copy per variant, rebuilt every 5 minutes.
 */
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return EXPERIMENTS.cta.map((cta) => ({ cta }));
}

// Same metadata as "/" (canonical "/"), because search engines fetch "/" and get this page.
export const metadata: Metadata = {
  title: { absolute: "SkillsAir: Affordable Tech Training for Young Africans" },
  alternates: { canonical: "/" },
};

export default function HomeVariantPage({ params }: { params: { cta: string } }) {
  if (!(EXPERIMENTS.cta as readonly string[]).includes(params.cta)) notFound();
  return <HomeContent cta={params.cta as Assignments["cta"]} />;
}
