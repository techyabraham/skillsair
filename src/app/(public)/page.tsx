import type { Metadata } from "next";
import { HomeContent } from "@/components/marketing/HomeContent";

export const metadata: Metadata = {
  // ≤ 60 characters; the description and share image come from the root layout.
  title: { absolute: "SkillsAir: Affordable Tech Training for Young Africans" },
  alternates: { canonical: "/" },
};

// Cached and rebuilt in the background at most every 5 minutes. Visitors normally reach this
// page through the middleware's rewrite to /home-v/[cta]; this is the default variant.
export const revalidate = 300;

export default function HomePage() {
  return <HomeContent cta="qualify" />;
}
