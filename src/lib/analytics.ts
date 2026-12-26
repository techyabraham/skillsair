/**
 * Funnel analytics (GA4 + Meta Pixel). Scripts load only when the IDs are configured and the
 * visitor accepted measurement cookies; until then `track` is a no-op.
 */

export const CONSENT_COOKIE = "sa_consent";
export type ConsentChoice = "all" | "essential";

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID || "";
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || "";
export const analyticsConfigured = Boolean(GA_ID || META_PIXEL_ID);

export type FunnelEvent =
  | "view_school"
  | "view_programme"
  | "preview_lesson_play"
  | "renewal_prompt_shown"
  | "renewal_prompt_clicked"
  | "apply_start"
  | "apply_step_complete"
  | "lead_captured"
  | "qualifier_complete"
  | "offer_view"
  | "account_created"
  | "checkout_start"
  | "payment_success"
  | "whatsapp_click"
  | "chat_open"
  | "chat_continue"
  | "chat_new"
  | "rescue_shown"
  | "rescue_reason"
  | "rescue_dismissed"
  | "rescue_followup_open"
  | "quiz_complete"
  | "quiz_start"
  | "quiz_question_view"
  | "quiz_question_answer"
  | "quiz_tiebreaker_view"
  | "quiz_result_view"
  | "quiz_waitlist_join"
  | "quiz_share"
  | "experiment_variant"
  | "plan_viewed"
  | "plan_continue_clicked"
  | "plan_reset"
  | "plan_pace_changed"
  | "plan_week_completed"
  | "plan_chapter_view_cancelled"
  | "plan_ahead"
  | "pwa_launch"
  | "pwa_install_prompt_shown"
  | "pwa_install_clicked"
  | "pwa_installed"
  | "view_guide"
  | "seo_landing"
  | "pwa_install_dismissed";

const META_EVENTS: Partial<Record<FunnelEvent, string>> = {
  view_programme: "ViewContent",
  lead_captured: "Lead",
  account_created: "CompleteRegistration",
  checkout_start: "InitiateCheckout",
  payment_success: "Purchase",
};

type Params = Record<string, string | number | boolean | undefined>;

export interface TrackOptions {
  /** Meta deduplicates a browser and server event that share this ID (the order reference for Purchase). */
  eventId?: string;
}

/**
 * The parameters Meta gets, or null to send nothing to Meta. Purchase goes only for a first
 * enrolment (the backend marks it `conversion`): never for certificates or monthly renewals, so ads
 * optimise for new learners. The backend reports the same Purchase through the Conversions API.
 */
function metaParams(event: FunnelEvent, params: Params): Record<string, unknown> | null {
  if (event === "view_programme") {
    const programme = typeof params.programme === "string" ? params.programme : "";
    return programme ? { content_ids: [programme], content_type: "product", content_name: programme } : {};
  }
  if (event === "payment_success") {
    if (params.conversion !== true) return null;
    const programme = typeof params.programme === "string" ? params.programme : "";
    return { value: params.value, currency: params.currency, ...(programme ? { content_ids: [programme], content_type: "product" } : {}) };
  }
  return params;
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export function readConsent(): ConsentChoice | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${CONSENT_COOKIE}=`));
  const value = match?.split("=")[1];
  return value === "all" || value === "essential" ? value : null;
}

export function writeConsent(choice: ConsentChoice): void {
  document.cookie = `${CONSENT_COOKIE}=${choice}; path=/; max-age=${180 * 24 * 60 * 60}; samesite=lax`;
  window.dispatchEvent(new CustomEvent("sa-consent", { detail: choice }));
}

export function track(event: FunnelEvent, params: Params = {}, options: TrackOptions = {}): void {
  if (typeof window === "undefined" || readConsent() !== "all") return;
  try {
    window.gtag?.("event", event, params);
    const metaEvent = META_EVENTS[event];
    const forMeta = metaEvent ? metaParams(event, params) : null;
    if (metaEvent && forMeta) window.fbq?.("track", metaEvent, forMeta, options.eventId ? { eventID: options.eventId } : undefined);
  } catch {
    // Analytics must never break the page.
  }
}
