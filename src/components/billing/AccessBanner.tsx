"use client";

import Link from "next/link";
import { useBillingStatus } from "@/hooks/useBillingStatus";
import { cn } from "@/lib/utils";

const TONE = {
  urgent: "border-error/30 bg-error-light",
  warning: "border-warning/40 bg-warning-light",
  info: "border-primary-200 bg-primary-50",
} as const;

/**
 * The strip under the header on every learner page while something needs paying for: ended access,
 * a failed payment, grace days, a month ending soon, or a programme chosen but not paid for. It
 * replaces the old card-only "payment didn't go through" banner, so transfer and OPay learners and
 * learners moved over from WordPress see it too.
 */
export function AccessBanner() {
  const { actions, top } = useBillingStatus();
  if (!top) return null;
  const more = actions.length - 1;

  return (
    <div role={top.tone === "urgent" ? "alert" : "status"} className={cn("border-b px-4 py-3 sm:px-6", TONE[top.tone])}>
      <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-neutral-900">
          <p>
            <strong>{top.title}.</strong> {top.message}
          </p>
          {more > 0 && (
            <Link href="/dashboard/subscription#renew" className="mt-1 inline-block font-medium text-primary-800 underline">
              {more === 1 ? "1 more programme needs attention" : `${more} more programmes need attention`}
            </Link>
          )}
        </div>
        <a
          href={top.href}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-accent-700 px-5 text-sm font-semibold text-white hover:bg-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800"
        >
          {top.cta}
        </a>
      </div>
    </div>
  );
}
