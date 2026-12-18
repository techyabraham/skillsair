"use client";

import Link from "next/link";
import { site } from "@/content/site";
import { ChatButton } from "@/components/support/ChatLink";

/**
 * Shown when a public page can't load its data (for example the backend is briefly down). The
 * response is a 5xx, so search engines retry later instead of indexing this message, and pages
 * already cached keep serving their last good copy.
 */
export default function PublicError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="container-wide max-w-2xl">
        <p className="eyebrow">Just a moment</p>
        <h1 className="mt-3 text-[2rem] font-bold leading-[1.1] text-navy md:text-[2.75rem]">This page is loading slowly</h1>
        <p className="mt-4 text-lg text-neutral-700">We couldn&apos;t load it just now. Please try again in a minute, or chat with us and we&apos;ll help straight away.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={reset} className="min-h-12 rounded-xl bg-primary-800 px-6 font-semibold text-white hover:bg-primary-900">
            Try again
          </button>
          <ChatButton className="flex min-h-12 items-center justify-center rounded-xl border-2 border-neutral-300 px-6 font-semibold text-neutral-800 hover:bg-neutral-50">
            Chat with {site.advisor.name}
          </ChatButton>
          <Link href="/schools" className="flex min-h-12 items-center justify-center px-2 font-semibold text-accent-700 hover:underline">
            Browse schools
          </Link>
        </div>
      </div>
    </section>
  );
}
