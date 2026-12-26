"use client";

import { actionForProgramme, type BillingProgramme } from "@/lib/billing-status";
import { track } from "@/lib/analytics";

/**
 * Shown in place of the lesson video when access to the programme has ended: what happened, the
 * learner's own monthly rate, and one button to renew. Lessons stay listed so they can see what's waiting.
 */
export function AccessEndedPanel({ programme }: { programme: BillingProgramme }) {
  const action = actionForProgramme(programme);
  if (!action) return null;
  return (
    <div role="alert" className="flex h-full w-full flex-col items-center justify-center gap-3 bg-navy px-6 py-8 text-center text-white">
      <svg aria-hidden="true" className="h-10 w-10 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
      <p className="font-heading text-lg font-bold sm:text-xl">Renew your subscription to continue learning</p>
      <p className="max-w-md text-sm text-white/75">{action.message}</p>
      <a
        href={action.href}
        onClick={() => track("renewal_prompt_clicked", { kind: "renew", tone: "player" })}
        className="mt-2 inline-flex min-h-12 items-center justify-center rounded-xl bg-accent-700 px-6 text-base font-semibold text-white hover:bg-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        {action.cta}
      </a>
      <p className="text-xs text-white/60">Pay by bank transfer, OPay or card.</p>
    </div>
  );
}
