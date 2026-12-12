import OgImage from "./opengraph-image";

// Same picture as the Open Graph image, for X/Twitter cards (config must be literal, not re-exported).
export const runtime = "edge";
export const revalidate = 3600;
export const alt = "SkillsAir";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default OgImage;
