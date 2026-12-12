import { ImageResponse } from "next/og";

/**
 * The shared 1200 × 630 share image (WhatsApp, X, LinkedIn, Facebook previews). Navy background,
 * the real three-bar SkillsAir logo beside the "Skills"+"Air" wordmark, the page title and up to
 * three facts. Used by every `opengraph-image.tsx` so all previews look like one brand.
 */
export const OG_SIZE = { width: 1200, height: 630 };

const NAVY = "#0d1b4b";
const ORANGE = "#f97316";
const BARS = ["#339900", "#FFD600", "#D50000"];

interface OgInput {
  eyebrow?: string;
  title: string;
  facts?: string[];
}

/** Space Grotesk (the brand font, OFL licence: src/app/fonts/SpaceGrotesk-OFL.txt). */
async function loadFonts() {
  try {
    const [bold, medium] = await Promise.all([
      fetch(new URL("../../app/fonts/SpaceGrotesk-Bold.woff", import.meta.url)).then((res) => res.arrayBuffer()),
      fetch(new URL("../../app/fonts/SpaceGrotesk-Medium.woff", import.meta.url)).then((res) => res.arrayBuffer()),
    ]);
    return [
      { name: "Space Grotesk", data: bold, weight: 700 as const, style: "normal" as const },
      { name: "Space Grotesk", data: medium, weight: 500 as const, style: "normal" as const },
    ];
  } catch {
    return undefined; // Fall back to the built-in font rather than fail the image.
  }
}

export async function ogImage({ eyebrow, title, facts = [] }: OgInput): Promise<ImageResponse> {
  const fonts = await loadFonts();
  const size = title.length > 60 ? 56 : title.length > 36 ? 68 : 84;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: NAVY, color: "#FFFFFF", fontFamily: fonts ? "Space Grotesk" : "sans-serif", fontWeight: 500, position: "relative" }}>
        {/* Thin brand stripe along the top edge. */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 10, display: "flex" }}>
          {BARS.map((colour) => (
            <div key={colour} style={{ flex: 1, background: colour }} />
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 54, height: 54, padding: "5px 0" }}>
            {BARS.map((colour) => (
              <div key={colour} style={{ height: 11, borderRadius: 4, background: colour }} />
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700, letterSpacing: -1 }}>
            <span>Skills</span>
            <span style={{ color: ORANGE }}>Air</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {eyebrow ? <div style={{ fontSize: 30, color: "#fdba74" }}>{eyebrow}</div> : null}
          <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2, maxWidth: 1040 }}>{title}</div>
        </div>
        <div style={{ display: "flex", gap: 14, fontSize: 26 }}>
          {facts.slice(0, 3).map((fact) => (
            <div key={fact} style={{ display: "flex", padding: "10px 20px", borderRadius: 999, border: "2px solid rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.08)" }}>
              {fact}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...OG_SIZE, ...(fonts ? { fonts } : {}) },
  );
}
