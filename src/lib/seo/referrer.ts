/**
 * Names the search engine or AI assistant a visit came from, from document.referrer, so organic
 * and AI-referred visits can be counted separately (analytics event `seo_landing`).
 */
const SOURCES: Array<{ name: string; kind: "search" | "ai"; test: RegExp }> = [
  { name: "chatgpt", kind: "ai", test: /(^|\.)(chatgpt\.com|chat\.openai\.com)$/ },
  { name: "perplexity", kind: "ai", test: /(^|\.)perplexity\.ai$/ },
  { name: "gemini", kind: "ai", test: /^gemini\.google\.com$/ },
  { name: "copilot", kind: "ai", test: /^copilot\.microsoft\.com$/ },
  { name: "claude", kind: "ai", test: /^claude\.ai$/ },
  { name: "google", kind: "search", test: /(^|\.)google\.[a-z.]+$/ },
  { name: "bing", kind: "search", test: /(^|\.)bing\.com$/ },
  { name: "yahoo", kind: "search", test: /(^|\.)yahoo\.com$/ },
  { name: "duckduckgo", kind: "search", test: /(^|\.)duckduckgo\.com$/ },
  { name: "yandex", kind: "search", test: /(^|\.)yandex\.[a-z.]+$/ },
  { name: "brave", kind: "search", test: /^search\.brave\.com$/ },
];

export function searchSource(referrer: string | null | undefined): { name: string; kind: "search" | "ai" } | null {
  if (!referrer) return null;
  let host: string;
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {
    return null;
  }
  const match = SOURCES.find((source) => source.test.test(host));
  return match ? { name: match.name, kind: match.kind } : null;
}
