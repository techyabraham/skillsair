"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChatIcon, openImisiChat } from "@/components/support/ChatLink";

/** Phones only: after 30% of the page, a bottom bar with the one primary action and the chat. */
export function StickyMobileCTA({ href = "/apply", label = "Apply for a scholarship seat →" }: { href?: string; label?: string } = {}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setVisible(scrollable > 0 && window.scrollY / scrollable > 0.3);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lift the chat bubble above this bar while it shows (see globals.css).
  useEffect(() => {
    document.documentElement.classList.toggle("sa-cta-bar", visible);
    return () => document.documentElement.classList.remove("sa-cta-bar");
  }, [visible]);

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white p-3 shadow-modal transition-transform duration-200 md:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}
      aria-hidden={!visible}
    >
      <div className="flex gap-3">
        <Link href={href} tabIndex={visible ? 0 : -1} className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-accent-700 px-4 text-sm font-semibold text-white hover:bg-accent-800">
          {label}
        </Link>
        <button
          type="button"
          onClick={() => openImisiChat()}
          tabIndex={visible ? 0 : -1}
          aria-label="Chat with Imisi"
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-800 text-white"
        >
          <ChatIcon className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
