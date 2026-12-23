"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export interface HelpSearchItem {
  slug: string;
  title: string;
  summary: string;
  category: string;
  /** Lower-case text to match: title, summary, keywords and body. */
  haystack: string;
}

/** Instant search across Help Center articles (all on the page; no server round trip). */
export function HelpSearch({ items }: { items: HelpSearchItem[] }) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter((word) => word.length > 1);
    if (!words.length) return [];
    return items
      .map((item) => {
        const title = item.title.toLowerCase();
        let score = 0;
        for (const word of words) {
          if (!item.haystack.includes(word)) return null;
          score += title.includes(word) ? 3 : 1;
        }
        return { item, score };
      })
      .filter((entry): entry is { item: HelpSearchItem; score: number } => entry !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((entry) => entry.item);
  }, [items, query]);

  return (
    <div className="relative mx-auto mt-6 max-w-2xl">
      <label htmlFor="help-search" className="sr-only">Search the Help Center</label>
      <div className="flex items-center gap-2 rounded-2xl bg-white px-4 shadow-sm ring-1 ring-neutral-200 focus-within:ring-2 focus-within:ring-primary-600">
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-neutral-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          id="help-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search: payment failed, certificate, laptop…"
          autoComplete="off"
          className="min-h-14 w-full bg-transparent text-[16px] text-neutral-900 placeholder:text-neutral-400 focus:outline-none"
        />
      </div>
      {query.trim().length > 1 && (
        <div className="mt-2 overflow-hidden rounded-2xl bg-white text-left shadow-lg ring-1 ring-neutral-200" role="region" aria-live="polite" aria-label="Search results">
          {results.length ? (
            <ul className="divide-y divide-neutral-100">
              {results.map((item) => (
                <li key={item.slug}>
                  <Link href={`/help/${item.slug}`} className="block px-4 py-3 hover:bg-neutral-50">
                    <span className="block font-semibold text-neutral-900">{item.title}</span>
                    <span className="block text-sm text-neutral-600">{item.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-sm text-neutral-600">No articles match that yet. Ask Imisi in the chat: it answers straight away.</p>
          )}
        </div>
      )}
    </div>
  );
}
