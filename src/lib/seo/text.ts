/** Text helpers for titles, meta descriptions and structured data. */

/** Collapses whitespace and strips HTML tags. */
export function plainText(value: string | null | undefined): string {
  return (value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Shortens text to at most `max` characters at a word boundary, ending with "…" when cut.
 * Search engines cut meta descriptions at about 155 characters; cutting mid-word looks broken.
 */
export function trimToLength(value: string | null | undefined, max = 155): string {
  const text = plainText(value);
  if (text.length <= max) return text;
  const room = text.slice(0, max - 1);
  const lastSpace = room.lastIndexOf(" ");
  const cut = (lastSpace > max * 0.6 ? room.slice(0, lastSpace) : room).replace(/[\s,;:.–—-]+$/, "");
  return `${cut}…`;
}

/** A meta description: plain text, at most 155 characters, cut at a word boundary. */
export function metaDescription(value: string | null | undefined): string {
  return trimToLength(value, 155);
}

/** First candidate that fits `max` characters, else the last one trimmed to fit. */
export function firstThatFits(candidates: string[], max = 60): string {
  const clean = candidates.map((candidate) => plainText(candidate)).filter(Boolean);
  return clean.find((candidate) => candidate.length <= max) ?? trimToLength(clean[clean.length - 1] ?? "", max);
}

/** Estimated reading time in whole minutes (at least 1), at 200 words a minute. */
export function readingMinutes(text: string): number {
  const words = plainText(text).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
