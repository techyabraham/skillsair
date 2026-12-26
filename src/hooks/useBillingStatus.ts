"use client";

import useSWR from "swr";
import { useAuth } from "@/hooks/useAuth";
import { billingActions, type BillingStatus } from "@/lib/billing-status";

const fetcher = async (url: string): Promise<BillingStatus> => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Billing status unavailable");
  return response.json() as Promise<BillingStatus>;
};

/**
 * The learner's renewals and unfinished payments, shared by the banner, pop-up, menu, course cards
 * and player (one request, cached). Checked again when they come back to the tab, so a payment made
 * in another tab clears the prompts.
 */
export function useBillingStatus() {
  const { user } = useAuth();
  const { data, isLoading, mutate } = useSWR<BillingStatus>(user ? "/api/billing/status" : null, fetcher, {
    revalidateOnFocus: true,
    dedupingInterval: 30_000,
    shouldRetryOnError: false,
  });
  const actions = billingActions(data);
  return { status: data, actions, top: actions[0] ?? null, isLoading, refresh: mutate };
}
