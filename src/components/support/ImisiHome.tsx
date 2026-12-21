"use client";

/**
 * The Imisi start screen, shown when the chat button is tapped (in place of jumping straight back
 * into the last conversation, which is all the Chatwoot window can do):
 *  - "Recent conversation": a one-line preview of the last chat; tap to continue it.
 *  - "Start a new conversation": type a question; a fresh chat starts and Imisi answers.
 *
 * It catches clicks on Chatwoot's own chat button (so Chatwoot keeps its position, unread badge
 * and phone layout), and opens from "Chat with Imisi" links (the `imisi:open-home` event).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";

type Recent = {
  status: "open" | "pending" | "resolved" | "snoozed";
  last: { text: string; fromVisitor: boolean; at: number; by: string | null } | null;
} | null;

type ChatwootControl = { isOpen?: boolean; toggle(state?: "open" | "close"): void };

const chat = () => (window as unknown as { $chatwoot?: ChatwootControl }).$chatwoot;

export const OPEN_HOME_EVENT = "imisi:open-home";

function timeAgo(seconds: number): string {
  const minutes = Math.max(0, Math.round((Date.now() / 1000 - seconds) / 60));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days}d ago`;
}

/** Reloads the chat window so it shows the newest conversation, then opens it. */
function openNewestConversation() {
  const frame = document.getElementById("chatwoot_live_chat_widget") as HTMLIFrameElement | null;
  if (!frame) {
    chat()?.toggle("open");
    return;
  }
  let opened = false;
  const open = () => {
    if (opened) return;
    opened = true;
    window.removeEventListener("chatwoot:ready", open);
    // The window goes straight into the conversation only if its messages have loaded by the time
    // it opens; give them a moment after the reload.
    window.setTimeout(() => chat()?.toggle("open"), 1800);
  };
  window.addEventListener("chatwoot:ready", open);
  window.setTimeout(open, 5000);
  frame.src = frame.src;
}

export function ImisiHome({ enabled }: { enabled: boolean }) {
  const [open, setOpen] = useState(false);
  const [recent, setRecent] = useState<Recent | undefined>(undefined);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const loadRecent = useCallback(async () => {
    const response = await fetch("/api/chat/recent", { cache: "no-store" }).catch(() => null);
    const data = (await response?.json().catch(() => null)) as { conversation?: Recent } | null;
    setRecent(data?.conversation ?? null);
  }, []);

  const show = useCallback(() => {
    setError(null);
    setOpen(true);
    void loadRecent();
    track("chat_open", {});
  }, [loadRecent]);

  // The chat button: open this screen instead of the last conversation (and close it again).
  useEffect(() => {
    if (!enabled) return;
    document.documentElement.dataset.imisiHome = "1";
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target?.closest?.(".woot-widget-bubble")) return;
      if (chat()?.isOpen) return; // Chatwoot closes its window as usual.
      event.preventDefault();
      event.stopImmediatePropagation();
      setOpen((wasOpen) => {
        if (!wasOpen) {
          setError(null);
          void loadRecent();
          track("chat_open", {});
        }
        return !wasOpen;
      });
    };
    document.addEventListener("click", onClick, true);
    const onOpenHome = () => show();
    window.addEventListener(OPEN_HOME_EVENT, onOpenHome);
    // If the Chatwoot window opens some other way (an unread message, the "leaving?" card), step aside.
    const onChatOpened = () => setOpen(false);
    window.addEventListener("chatwoot:opened", onChatOpened);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(OPEN_HOME_EVENT, onOpenHome);
      window.removeEventListener("chatwoot:opened", onChatOpened);
      delete document.documentElement.dataset.imisiHome;
    };
  }, [enabled, loadRecent, show]);

  // The chat button shows a close icon while this screen is open.
  useEffect(() => {
    document.documentElement.classList.toggle("sa-imisi-home-open", open);
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!enabled || !open) return null;

  const continueChat = () => {
    track("chat_continue", {});
    setOpen(false);
    chat()?.toggle("open");
  };

  const startNew = async () => {
    const message = draft.trim();
    if (!message || sending) return;
    setSending(true);
    setError(null);
    const response = await fetch("/api/chat/new", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
    }).catch(() => null);
    setSending(false);
    if (response?.ok) {
      track("chat_new", {});
      setDraft("");
      setOpen(false);
      openNewestConversation();
      return;
    }
    const data = (await response?.json().catch(() => null)) as { error?: string } | null;
    if (data?.error === "person_handling") {
      setError("A colleague is still helping you in your last conversation, so let's continue there.");
      return;
    }
    if (data?.error === "no_chat_session") {
      // First chat in this browser: the chat window starts it.
      setOpen(false);
      chat()?.toggle("open");
      return;
    }
    setError("That didn't send. Please try again.");
  };

  const hasRecent = Boolean(recent && recent.last);
  const personHandling = recent?.status === "open";

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label={`Chat with ${site.advisor.name}`}
      className="sa-imisi-home fixed inset-0 z-[2147482999] flex flex-col overflow-hidden bg-neutral-50 sm:inset-auto sm:bottom-[104px] sm:right-5 sm:h-[min(600px,calc(100vh-140px))] sm:w-[400px] sm:rounded-2xl sm:shadow-modal"
    >
      <div className="bg-primary-800 px-5 pb-10 pt-6 text-white">
        <div className="flex items-start justify-between">
          <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 font-heading text-base font-bold">
            {site.advisor.name.charAt(0)}
          </span>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 hover:bg-white/10 hover:text-white">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <p className="mt-5 font-heading text-2xl font-bold">Hi there 👋 I&apos;m {site.advisor.name}</p>
        <p className="mt-1 text-[15px] text-white/85">Ask me anything about SkillsAir. I reply right away.</p>
      </div>

      <div className="-mt-6 flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {recent === undefined && <div className="h-20 animate-pulse rounded-2xl bg-white shadow-sm" aria-hidden="true" />}

        {hasRecent && recent?.last && (
          <button type="button" onClick={continueChat} className="block w-full rounded-2xl bg-white p-4 text-left shadow-sm ring-1 ring-neutral-200 hover:ring-primary-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700">
            <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Recent conversation</span>
            <span className="mt-2 flex items-center gap-3">
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-800 text-sm font-bold text-white">
                {recent.last.fromVisitor ? "Y" : (recent.last.by ?? site.advisor.name).charAt(0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] text-neutral-900">
                  {recent.last.fromVisitor ? "You: " : ""}
                  {recent.last.text}
                </span>
                <span className="block text-xs text-neutral-500">
                  {recent.last.fromVisitor ? "You" : (recent.last.by ?? site.advisor.name)} · {timeAgo(recent.last.at)}
                  {personHandling ? " · a colleague is helping" : ""}
                </span>
              </span>
              <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-neutral-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </span>
          </button>
        )}

        {recent !== undefined && (
          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-neutral-200">
            <label htmlFor="imisi-new-message" className="text-[15px] font-semibold text-neutral-900">
              {hasRecent ? "Start a new conversation" : "Start a conversation"}
            </label>
            <p className="text-xs text-neutral-500">Typically replies right away</p>
            <div className="mt-3 flex items-end gap-2">
              <textarea
                id="imisi-new-message"
                ref={inputRef}
                rows={2}
                maxLength={1000}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void startNew();
                  }
                }}
                placeholder="Ask a question…"
                className="min-h-[48px] flex-1 resize-none rounded-xl border border-neutral-300 px-3 py-2 text-[15px] text-neutral-900 placeholder:text-neutral-400 focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
              <button
                type="button"
                onClick={() => void startNew()}
                disabled={!draft.trim() || sending}
                aria-label="Send"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-800 text-white hover:bg-primary-900 disabled:opacity-40"
              >
                {sending ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                ) : (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                )}
              </button>
            </div>
            {error && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {error}{" "}
                {personHandling && (
                  <button type="button" onClick={continueChat} className="font-semibold underline">
                    Continue
                  </button>
                )}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
