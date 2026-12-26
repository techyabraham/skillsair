"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { hidesTabBar } from "@/components/layout/LearnerTabBar";
import { useBillingStatus } from "@/hooks/useBillingStatus";
import { actionsSignature } from "@/lib/billing-status";
import { track } from "@/lib/analytics";

const SEEN_KEY = "sa_renew_prompt";

/**
 * The pop-up that greets a learner after they log in when their access has ended, a payment failed,
 * their paid month is over, or they chose a programme but haven't paid. It shows once per visit (per
 * browser session), and again whenever something new needs doing. Not on the lesson player or exam
 * pages: the player shows its own renewal message in place of the video.
 */
export function RenewalPrompt() {
  const pathname = usePathname() ?? "";
  const { actions, top } = useBillingStatus();
  const [open, setOpen] = useState(false);
  const signature = actionsSignature(actions);
  // Only ended access, failed payments, grace days and unpaid choices interrupt; "ends in a few days" stays in the banner.
  const interrupts = actions.some((action) => action.interrupt);

  useEffect(() => {
    if (!top || !interrupts || hidesTabBar(pathname)) return;
    let seen = "";
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) ?? "";
    } catch {
      // storage blocked: show it once for this page view
    }
    if (seen === signature) return;
    setOpen(true);
    track("renewal_prompt_shown", { kind: top.kind, tone: top.tone });
  }, [top, interrupts, pathname, signature]);

  const close = () => {
    setOpen(false);
    try {
      window.sessionStorage.setItem(SEEN_KEY, signature);
    } catch {
      // fine: it may show again on the next page
    }
  };

  if (!top || !open) return null;
  const others = actions.slice(1, 3);

  return (
    <Modal isOpen={open} onClose={close} size="md">
      <div className="text-center">
        <div
          aria-hidden="true"
          className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full ${top.tone === "info" ? "bg-primary-50 text-primary-800" : "bg-accent-50 text-accent-700"}`}
        >
          <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {top.kind === "pay" ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            )}
          </svg>
        </div>
        <h2 className="font-heading text-xl font-bold text-neutral-900">{top.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-600">{top.message}</p>
        <a
          href={top.href}
          onClick={() => {
            track("renewal_prompt_clicked", { kind: top.kind, tone: top.tone });
            try {
              window.sessionStorage.setItem(SEEN_KEY, signature);
            } catch {
              // fine
            }
          }}
          className="mt-6 flex min-h-12 w-full items-center justify-center rounded-xl bg-accent-700 px-5 text-base font-semibold text-white hover:bg-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-800"
        >
          {top.cta}
        </a>
        <p className="mt-2 text-xs text-neutral-500">Pay by bank transfer, OPay or card.</p>
        {others.length > 0 && (
          <ul className="mt-5 space-y-2 border-t border-neutral-100 pt-4 text-left">
            {others.map((action) => (
              <li key={`${action.kind}-${action.slug}`} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-neutral-700">{action.title}</span>
                <a href={action.href} className="shrink-0 font-semibold text-primary-800 underline">{action.cta}</a>
              </li>
            ))}
          </ul>
        )}
        <button type="button" onClick={close} className="mt-4 min-h-11 text-sm font-medium text-neutral-500 hover:text-neutral-800">
          Not now
        </button>
      </div>
    </Modal>
  );
}
