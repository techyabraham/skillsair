"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type PageMenuItem = { id: string; label: string };

/** A section counts as "being read" once its top passes this line (below the sticky site header). */
const READING_LINE = 140;

/**
 * Tracks the section being read. A tapped item stays current until the reader scrolls again,
 * so short sections near the end of the page (which can't reach the top) still show as current.
 */
function useCurrentSection(items: PageMenuItem[]) {
  const [current, setCurrent] = useState(items[0]?.id ?? "");
  const pinned = useRef(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (pinned.current) return;
      const page = document.documentElement;
      let next = items[0]?.id ?? "";
      if (window.scrollY > 0 && window.innerHeight + window.scrollY >= page.scrollHeight - 2) {
        next = items[items.length - 1]?.id ?? next;
      } else {
        for (const item of items) {
          const section = document.getElementById(item.id);
          if (section && section.getBoundingClientRect().top <= READING_LINE) next = item.id;
        }
      }
      setCurrent(next);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const unpin = () => {
      pinned.current = false;
    };
    const hash = window.location.hash.slice(1);
    if (items.some((item) => item.id === hash)) {
      pinned.current = true;
      setCurrent(hash);
    } else {
      update();
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const inputs = ["wheel", "touchmove", "keydown", "pointerdown"] as const;
    inputs.forEach((name) => window.addEventListener(name, unpin, { passive: true }));
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      inputs.forEach((name) => window.removeEventListener(name, unpin));
    };
  }, [items]);

  const choose = (id: string) => {
    pinned.current = true;
    setCurrent(id);
  };
  return { current, choose };
}

function MenuList({ items, current, onChoose }: { items: PageMenuItem[]; current: string; onChoose: (id: string) => void }) {
  return (
    <ol className="space-y-2">
      {items.map((item, index) => {
        const active = item.id === current;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active ? "location" : undefined}
              onClick={() => onChoose(item.id)}
              className={cn(
                "group flex min-h-11 items-start gap-3 rounded-xl px-3 py-2.5 text-[15px] leading-6 transition-colors duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-800",
                active ? "bg-primary-800 font-semibold text-white" : "font-medium text-neutral-700 hover:bg-primary-100 hover:text-primary-900"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors duration-150",
                  active ? "bg-white text-primary-800" : "bg-neutral-100 text-neutral-700 group-hover:bg-primary-800 group-hover:text-white"
                )}
              >
                {index + 1}
              </span>
              <span className="min-w-0">{item.label}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** "On this page" card beside the text (large screens). */
export function PageMenu({ items }: { items: PageMenuItem[] }) {
  const { current, choose } = useCurrentSection(items);
  const list = useRef<HTMLDivElement>(null);

  // Long menus scroll inside the card: keep the current item in view without moving the page.
  useEffect(() => {
    const box = list.current;
    const link = box?.querySelector<HTMLElement>("[aria-current]");
    if (!box || !link) return;
    const outer = box.getBoundingClientRect();
    const inner = link.getBoundingClientRect();
    if (inner.top < outer.top) box.scrollTop -= outer.top - inner.top + 12;
    else if (inner.bottom > outer.bottom) box.scrollTop += inner.bottom - outer.bottom + 12;
  }, [current]);

  return (
    <nav aria-label="On this page" className="sticky top-24 flex max-h-[calc(100vh-7.5rem)] flex-col overflow-hidden rounded-2xl border-t-4 border-accent bg-white shadow-lg ring-1 ring-neutral-200">
      <p className="px-6 pb-3 pt-5 font-heading text-lg font-bold text-neutral-900">On this page</p>
      <div ref={list} className="min-h-0 overflow-y-auto overscroll-contain px-3 pb-4 pt-1">
        <MenuList items={items} current={current} onChoose={choose} />
      </div>
    </nav>
  );
}

/** The same menu as a fold-out card (phones and tablets). Closes after a choice. */
export function PageMenuFold({ items }: { items: PageMenuItem[] }) {
  const { current, choose } = useCurrentSection(items);
  const fold = useRef<HTMLDetailsElement>(null);
  return (
    <details ref={fold} className="group/fold mt-6 rounded-2xl border-t-4 border-accent bg-white shadow-md ring-1 ring-neutral-200 lg:hidden">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between rounded-2xl px-5 py-3 font-heading text-lg font-bold text-neutral-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-800 [&::-webkit-details-marker]:hidden">
        On this page
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-primary-800 transition-transform group-open/fold:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      <div className="px-2 pb-3">
        <MenuList
          items={items}
          current={current}
          onChoose={(id) => {
            choose(id);
            // Close first, so the page jumps to where the section ends up.
            if (fold.current) fold.current.open = false;
          }}
        />
      </div>
    </details>
  );
}
