"use client";

import { useBillingStatus } from "@/hooks/useBillingStatus";
import { cn } from "@/lib/utils";

/**
 * Everything that needs paying for, each with its own button: the top of "My Subscriptions"
 * (anchor #renew, where the banner's "more programmes" link lands).
 */
export function RenewalList({ className }: { className?: string }) {
  const { actions } = useBillingStatus();
  if (!actions.length) return null;
  return (
    <section id="renew" aria-labelledby="renew-heading" className={cn("scroll-mt-24 rounded-2xl border-2 border-accent-200 bg-accent-50 p-5", className)}>
      <h2 id="renew-heading" className="font-heading text-lg font-bold text-neutral-900">Needs your attention</h2>
      <ul className="mt-3 divide-y divide-accent-100">
        {actions.map((action) => (
          <li key={`${action.kind}-${action.slug}`} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm">
              <p className="font-semibold text-neutral-900">{action.title}</p>
              <p className="mt-0.5 text-neutral-600">{action.message}</p>
            </div>
            <a
              href={action.href}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-accent-700 px-5 text-sm font-semibold text-white hover:bg-accent-800"
            >
              {action.cta}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
