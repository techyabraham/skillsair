import { formatDate } from "./utils";
import type { Subscription } from "../types/order";

const DAY = 86_400_000;

/** What the confirmation says changes: the paid month runs from today, so the next payment moves too. */
export function startNowConfirmation(subscription: Pick<Subscription, "planName" | "startsAt" | "billingPeriod">, now = Date.now()): string {
  const monthLength = subscription.billingPeriod === "year" ? 365 : 30;
  const next = formatDate(new Date(now + monthLength * DAY).toISOString());
  return `Start ${subscription.planName} now?\n\nYour programme opens today instead of ${formatDate(subscription.startsAt || "")}. The month you paid for runs from today, so your next payment will be due ${next}. Your price stays exactly the same.`;
}
