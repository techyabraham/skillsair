import type { Metadata, Viewport } from "next";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { guidedPlanOn } from "@/content/site";
import { Analytics } from "@/components/analytics/Analytics";
import { AttributionCapture } from "@/components/analytics/AttributionCapture";
import { PwaRegister } from "@/components/pwa/PwaRegister";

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

const TITLE = "SkillsAir: Affordable, job-ready tech training for young Africans";
const DESCRIPTION =
  `Learn AI, data, design, engineering, security or marketing ${guidedPlanOn ? "with a guided 12-week plan" : "in about 12 weeks"}. Earn a verifiable certificate and unlock internship opportunities. Apply in 60 seconds.`;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://skillsair.com"),
  title: {
    default: TITLE,
    template: "%s | SkillsAir",
  },
  description: DESCRIPTION,
  keywords: ["tech courses in Nigeria", "affordable tech training", "data analysis course Nigeria", "UI/UX design course Nigeria", "cybersecurity course Nigeria", "AI course Nigeria"],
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
  twitter: {
    card: "summary",
    title: TITLE,
    description: DESCRIPTION,
    creator: "@skillsair",
  },
  // Staging (NEXT_PUBLIC_APP_ENV=staging) tells search engines not to index or follow anything.
  robots: process.env.NEXT_PUBLIC_APP_ENV === "staging" ? { index: false, follow: false } : { index: true, follow: true },
  // Installed on an iPhone home screen: full screen, with the app's name under the icon.
  appleWebApp: { capable: true, title: "SkillsAir", statusBarStyle: "default" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" className={spaceGrotesk.variable}>
      <body className="font-sans antialiased bg-white text-neutral-900 text-[17px] leading-[1.6]">
        <Providers>{children}</Providers>
        <AttributionCapture />
        <Analytics />
        <PwaRegister />
      </body>
    </html>
  );
}
