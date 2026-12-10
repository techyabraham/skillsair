"use client";

import { useState } from "react";
import useSWR from "swr";
import { useAuth } from "@/hooks/useAuth";
import { wooApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { startNowConfirmation } from "@/lib/start-now";
import type { Subscription } from "@/types/order";

/** Starts a programme the learner chose to begin later. Shares the subscription cache with the other dashboard pieces. */
export function useStartNow() {
  const { user } = useAuth();
  const { data: subscriptions, mutate } = useSWR<Subscription[]>(
    user ? `/subscriptions/${user.id}` : null,
    () => wooApi.getSubscriptions(user!.id),
    { revalidateOnFocus: false },
  );
  const [startingId, setStartingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [startedId, setStartedId] = useState<number | null>(null);
  const waiting = (subscriptions || []).filter((subscription) => subscription.status === "active" && subscription.startsAt);

  const start = async (subscription: Subscription) => {
    if (!window.confirm(startNowConfirmation(subscription))) return;
    setStartingId(subscription.id);
    setError("");
    try {
      await wooApi.startSubscriptionNow(subscription.id);
      setStartedId(subscription.id);
      await mutate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start your programme. Please try again.");
    } finally {
      setStartingId(null);
    }
  };
  return { waiting, start, startingId, error, startedId };
}

/**
 * Shown across the dashboard while a learner who chose a later start (say March) is still waiting
 * for their programme to open: it can be opened today, or any day before.
 */
export function StartNowBanner() {
  const { waiting, start, startingId, error } = useStartNow();
  if (!waiting.length) return null;

  return (
    <div className="border-b border-primary-200 bg-primary-50 px-4 py-3 sm:px-6">
      <div className="mx-auto max-w-5xl space-y-3">
        {waiting.map((subscription) => (
          <div key={subscription.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-neutral-900">
              <strong>You&apos;re in. {subscription.planName} opens on {formatDate(subscription.startsAt || "")}.</strong> Want to begin sooner? You can start today.
            </p>
            <button
              type="button"
              onClick={() => start(subscription)}
              disabled={startingId !== null}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-accent-700 px-5 text-sm font-semibold text-white hover:bg-accent-800 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-700"
            >
              {startingId === subscription.id ? "Starting…" : "Start my programme now"}
            </button>
          </div>
        ))}
        {error && <p role="alert" className="text-sm text-error-dark">{error}</p>}
      </div>
    </div>
  );
}
