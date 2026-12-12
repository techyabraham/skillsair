import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { guidedPlanOn } from "@/content/site";
import { Analytics } from "@/components/analytics/Analytics";
import { AttributionCapture } from "@/components/analytics/AttributionCapture";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import { JsonLd } from "@/components/seo/JsonLd";
import { graph, organizationNode, websiteNode } from "@/lib/seo/jsonld";
import { SITE_URL, isStagingBuild } from "@/lib/seo/site";

// The design system uses Space Grotesk for both headings and body text.
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1e3a8a",
  // The installed app draws under the iPhone notch and home bar; layouts pad with env(safe-area-inset-*).
  viewportFit: "cover",
};

// ≤ 60 characters so search results show it whole.
const TITLE = "SkillsAir: Affordable Tech Training for Young Africans";
// ≤ 155 characters, so search results don't cut it off.
const DESCRIPTION = `Learn AI, data, design, engineering or security ${guidedPlanOn ? "on a guided 12-week plan" : "in about 12 weeks"}. Get a verifiable certificate and internship access. Apply free in 60 seconds.`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "SkillsAir",
  title: {
    default: TITLE,
    template: "%s | SkillsAir",
  },
  description: DESCRIPTION,
  authors: [{ name: "SkillsAir" }],
  icons: {
    // The three-bar SkillsAir icon (src/app/favicon.ico, icon.png, apple-icon.png).
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: "SkillsAir",
    title: TITLE,
    description: DESCRIPTION,
  },
  // Share images come from src/app/opengraph-image.tsx and the per-page ones.
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    creator: "@skillsair",
  },
  // Staging (NEXT_PUBLIC_APP_ENV=staging) tells search engines not to index or follow anything.
  robots: isStagingBuild
    ? { index: false, follow: false }
    : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  // Search Console / Bing Webmaster verification tags, when the owner sets them.
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION } } : {}),
  },
  // Installed on an iPhone home screen: full screen, with the app's name under the icon.
  appleWebApp: { capable: true, title: "SkillsAir", statusBarStyle: "default" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={spaceGrotesk.variable}>
      <body className="font-sans antialiased bg-white text-neutral-900 text-[17px] leading-[1.6]">
        {/* The organisation and website, once for the whole site (stable @ids that pages refer to). */}
        <JsonLd data={graph(organizationNode(), websiteNode())} />
        <Providers>{children}</Providers>
        <AttributionCapture />
        <Analytics />
        <PwaRegister />
      </body>
    </html>
  );
}
