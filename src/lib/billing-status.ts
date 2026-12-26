/**
 * What a learner needs to pay for (from the backend's GET /api/billing/status), and the words and
 * links the dashboard uses to put it in front of them: the pop-up after login, the banner on every
 * page, the menu item, course cards and the lesson player all read from here, so they always agree.
 */
export type ProgrammeState = "active" | "due_soon" | "grace" | "past_due" | "expired";

export interface BillingProgramme {
  courseId: number;
  slug: string;
  title: string;
  state: ProgrammeState;
  billing: "card" | "manual" | null;
  paidUntil: string | null;
  accessEndsAt: string | null;
  /** The learner's own monthly rate: the price they enrolled at. */
  monthly: { price: number; total: number } | null;
  renewUrl: string;
}

export interface PendingProgramme {
  courseId: number;
  slug: string;
  title: string;
  payUrl: string;
}

export interface BillingStatus {
  programmes: BillingProgramme[];
  pending: PendingProgramme[];
  needsAction: boolean;
}

export interface BillingAction {
  kind: "renew" | "pay";
  /** urgent: access has ended. warning: ends soon. info: chose a programme, hasn't paid. */
  tone: "urgent" | "warning" | "info";
  slug: string;
  programme: string;
  title: string;
  message: string;
  cta: string;
  href: string;
  /** Short label for menus and tabs. */
  menuLabel: string;
  /** Worth a pop-up: access ended, payment failed, grace days, or an unpaid choice. "Ends soon" stays in the banner. */
  interrupt: boolean;
}

const naira = (amount: number) => `₦${Math.round(amount).toLocaleString("en-NG")}`;
const day = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Africa/Lagos" }).format(new Date(iso)) : "";
const rate = (row: BillingProgramme) => (row.monthly ? ` You keep your rate: ${naira(row.monthly.price)} a month, the same as when you enrolled.` : "");

export function actionForProgramme(row: BillingProgramme): BillingAction | null {
  const base = { kind: "renew" as const, slug: row.slug, programme: row.title, href: row.renewUrl, menuLabel: "Renew subscription", interrupt: row.state !== "due_soon" };
  switch (row.state) {
    case "expired":
      return {
        ...base,
        tone: "urgent",
        title: `Your access to ${row.title} has ended`,
        message: `Renew to carry on learning. Your progress is saved, so you pick up where you stopped.${rate(row)}`,
        cta: "Renew now",
      };
    case "past_due":
      return {
        ...base,
        tone: "warning",
        title: `Your payment for ${row.title} didn't go through`,
        message: `You can keep learning${row.accessEndsAt ? ` until ${day(row.accessEndsAt)}` : " for a few more days"}. Renew by bank transfer, OPay or card so you don't lose access.${rate(row)}`,
        cta: "Renew now",
      };
    case "grace":
      return {
        ...base,
        tone: "warning",
        title: `Your paid month for ${row.title} has ended`,
        message: `You still have access${row.accessEndsAt ? ` until ${day(row.accessEndsAt)}` : " for a few more days"}. Pay for next month to keep learning.${rate(row)}`,
        cta: "Pay for next month",
      };
    case "due_soon":
      return {
        ...base,
        tone: "warning",
        title: `Your access to ${row.title} ends on ${day(row.paidUntil)}`,
        message: `Pay for next month now so you don't lose a day of learning.${rate(row)}`,
        cta: row.billing === "manual" ? "Pay for next month" : "Renew now",
      };
    default:
      return null;
  }
}

export function actionForPending(row: PendingProgramme): BillingAction {
  return {
    kind: "pay",
    tone: "info",
    slug: row.slug,
    programme: row.title,
    title: `Finish enrolling in ${row.title}`,
    message: `You chose ${row.title} but haven't paid yet. Pay now to start learning today.`,
    cta: "Pay now",
    href: row.payUrl,
    menuLabel: "Complete payment",
    interrupt: true,
  };
}

const ORDER: Record<string, number> = { expired: 0, past_due: 1, grace: 2, pending: 3, due_soon: 4 };

/** Every action, most urgent first: ended access, failed payment, grace days, unpaid choice, ending soon. */
export function billingActions(status: BillingStatus | undefined): BillingAction[] {
  if (!status) return [];
  const programmes = status.programmes
    .map((row) => ({ rank: ORDER[row.state] ?? 9, action: actionForProgramme(row) }))
    .filter((item): item is { rank: number; action: BillingAction } => item.action !== null);
  const pending = status.pending.map((row) => ({ rank: ORDER.pending, action: actionForPending(row) }));
  return [...programmes, ...pending].sort((a, b) => a.rank - b.rank).map((item) => item.action);
}

/** The row for one programme, if the learner is enrolled in it. */
export function programmeStatus(status: BillingStatus | undefined, slug: string): BillingProgramme | undefined {
  return status?.programmes.find((row) => row.slug === slug);
}

/** A short fingerprint of what needs doing, so the pop-up shows again when something new comes up. */
export function actionsSignature(actions: BillingAction[]): string {
  return actions.map((action) => `${action.kind}:${action.slug}:${action.tone}`).join("|");
}
