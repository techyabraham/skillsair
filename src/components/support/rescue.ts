/**
 * Starting an Imisi "rescue" chat from the page (RescuePrompt, follow-up email links).
 *
 * The reason, name and programme are set as attributes on the visitor's chat contact, then the
 * chat is opened. Chatwoot tells the agent the chat opened, with those attributes, and Imisi
 * speaks first. The attributes are hints from the browser; the agent cleans them and answers
 * each tap once.
 */
import { whatsappLink } from "@/content/site";

export type RescueReason = "payment" | "price" | "ask_someone" | "not_sure" | "later" | "followup";

type ChatApi = {
  isOpen?: boolean;
  toggle(state?: "open" | "close"): void;
  setCustomAttributes?(attributes: Record<string, string>): void;
};

function chat(): ChatApi | undefined {
  return (window as unknown as { $chatwoot?: ChatApi }).$chatwoot;
}

/** The chat widget has loaded and can take attributes. */
export function chatReady(): boolean {
  return typeof chat()?.setCustomAttributes === "function";
}

/** The card's line (the agent repeats the same words in the chat). */
export function rescueLine({ firstName, programme }: { firstName: string | null; programme: string | null }): string {
  return `Hi ${firstName || "there"}, looks like you didn't finish starting ${programme || "your programme"}. Anything I can help with?`;
}

/** "cyber-security" → "Cyber Security", for pages that only know the programme's slug. */
export function titleFromSlug(slug: string | null | undefined): string | null {
  const words = (slug ?? "").split(/[-_]+/).filter(Boolean);
  if (!words.length) return null;
  return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

function nonce(): string {
  const bytes = new Uint8Array(8);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** How long to let the widget save the attributes before opening it (they travel to Chatwoot separately). */
const SAVE_DELAY_MS = 1200;

export function startImisiRescue({
  reason,
  firstName,
  programme,
  page,
}: {
  reason: RescueReason;
  firstName: string | null;
  programme: string | null;
  page: string;
}) {
  const api = chat();
  if (!api?.setCustomAttributes) {
    window.open(whatsappLink(), "_blank", "noopener,noreferrer");
    return;
  }
  api.setCustomAttributes({
    imisi_rescue: `${reason}|${nonce()}|${Date.now()}`,
    imisi_rescue_name: (firstName ?? "").slice(0, 40),
    imisi_rescue_programme: (programme ?? "").slice(0, 60),
    imisi_rescue_page: window.location.pathname.slice(0, 60),
    imisi_rescue_from: page.slice(0, 20),
  });
  // The agent sees the attributes when the chat opens, so open it fresh after they're saved.
  if (api.isOpen) api.toggle("close");
  window.setTimeout(() => api.toggle("open"), SAVE_DELAY_MS);
}
