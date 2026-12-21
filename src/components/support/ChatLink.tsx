"use client";

/**
 * "Chat with Imisi" links and buttons. They open the website support chat (SupportChat.tsx).
 * If the chat isn't available (not configured, blocked, or still loading), they fall back to
 * WhatsApp so a visitor is never left without a way to reach us.
 *
 * To make WhatsApp the main channel again (e.g. once the WhatsApp Cloud API inbox is live and
 * you'd rather send people there), set `site.contactChannel` to "whatsapp" in content/site.ts.
 */
import { cn } from "@/lib/utils";
import { site, whatsappLink } from "@/content/site";
import { track } from "@/lib/analytics";

type ChatApi = { toggle(state?: "open" | "close"): void; setCustomAttributes?(attributes: Record<string, string>): void };

/** Opens the chat. `context` (e.g. a payment reference) is attached to the visitor for the team and Imisi. */
export function openImisiChat(context?: { whatsappText?: string; attributes?: Record<string, string> }) {
  const chat = (window as unknown as { $chatwoot?: ChatApi }).$chatwoot;
  if (site.contactChannel === "chat" && chat) {
    if (context?.attributes) chat.setCustomAttributes?.(context.attributes);
    // Imisi's start screen (recent conversation / start a new one) when it's on this page.
    if (document.documentElement.dataset.imisiHome === "1" && !context?.attributes) {
      window.dispatchEvent(new Event("imisi:open-home"));
      return;
    }
    chat.toggle("open");
    track("chat_open", {});
    return;
  }
  track("whatsapp_click", {});
  window.open(whatsappLink(context?.whatsappText), "_blank", "noopener,noreferrer");
}

export function ChatIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

type ChatLinkProps = {
  className?: string;
  children?: React.ReactNode;
  whatsappText?: string;
  attributes?: Record<string, string>;
};

/** An unstyled button that opens the chat; style it like the link or button it replaces. */
export function ChatButton({ className, children, whatsappText, attributes }: ChatLinkProps) {
  return (
    <button type="button" onClick={() => openImisiChat({ whatsappText, attributes })} className={className}>
      {children ?? `Chat with ${site.advisor.name}`}
    </button>
  );
}

/** Inline text link with a chat icon: "Chat with Imisi". */
export function ChatTextLink({ className, children, whatsappText, attributes }: ChatLinkProps) {
  return (
    <ChatButton
      whatsappText={whatsappText}
      attributes={attributes}
      className={cn("inline-flex items-center gap-1.5 font-medium text-primary-800 underline-offset-2 hover:underline", className)}
    >
      <ChatIcon className="h-4 w-4 text-primary-700" />
      {children ?? `Chat with ${site.advisor.name}`}
    </ChatButton>
  );
}
