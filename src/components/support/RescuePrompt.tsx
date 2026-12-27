"use client";

/**
 * The "leaving?" card. When someone looks like they're leaving the offer, account or checkout
 * page, or a payment fails, Imisi asks what's stopping them, with one-tap answers. A tap opens
 * the chat, and Imisi answers that reason there (the agent reads the tap from contact
 * attributes when the chat opens; see skillsair-support-agent/src/rescue.ts).
 *
 * Shown at most once per visit (a failed or abandoned payment can show it once more), never
 * while the chat is already open. Nothing shows when the chat isn't available.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { site } from "@/content/site";
import { track } from "@/lib/analytics";
import {
  chatReady,
  rescueLine,
  startImisiRescue,
  type RescueReason,
} from "@/components/support/rescue";

export type RescueTrigger =
  | "exit_intent"
  | "phone_return"
  | "idle"
  | "payment_failed"
  | "back_from_payment";

const CHOICES: Array<{
  reason: Exclude<RescueReason, "followup">;
  label: string;
}> = [
  { reason: "payment", label: "Payment problem" },
  { reason: "price", label: "The price" },
  { reason: "ask_someone", label: "Need to ask someone" },
  { reason: "not_sure", label: "Not sure it's for me" },
  { reason: "later", label: "Later" },
];

/** Waits this long on a page before "leaving" signals count (people glance at the tab bar on arrival). */
const ARM_AFTER_MS = 8_000;
/** A phone user away from the tab this long, then back, gets the card. */
const AWAY_MS = 15_000;
const SHOWN_KEY = "sa_rescue_shown";

function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSession(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {
    // Private mode or storage blocked: the card may show again; nothing breaks.
  }
}

type Props = {
  /** Where the card is shown ("offer", "account", "checkout", "payment"), for the team note and analytics. */
  page: string;
  programme?: string | null;
  firstName?: string | null;
  /** Show at once (a failed or abandoned payment) instead of waiting for a leaving signal. */
  immediate?: Extract<
    RescueTrigger,
    "payment_failed" | "back_from_payment"
  > | null;
  /** Checkout: show after this long without any tap, key or scroll. */
  idleMs?: number;
  /** They came from a follow-up email's "Chat with Imisi" link (?imisi=1): open the chat with Imisi's greeting. */
  greetFollowUp?: boolean;
};

export function RescuePrompt({
  page,
  programme = null,
  firstName = null,
  immediate = null,
  idleMs,
  greetFollowUp = false,
}: Props) {
  const { user } = useAuth();
  const [trigger, setTrigger] = useState<RescueTrigger | null>(null);
  const shownRef = useRef(false);
  const name = (firstName || user?.firstName || "").trim() || null;

  const show = useCallback(
    (why: RescueTrigger) => {
      if (shownRef.current || site.contactChannel !== "chat" || !chatReady())
        return;
      const payment = why === "payment_failed" || why === "back_from_payment";
      // Once per visit; a payment problem may show it once more.
      if (
        readSession(SHOWN_KEY) &&
        !(payment && !readSession(`${SHOWN_KEY}_payment`))
      )
        return;
      if (
        (window as unknown as { $chatwoot?: { isOpen?: boolean } }).$chatwoot
          ?.isOpen
      )
        return;
      shownRef.current = true;
      writeSession(SHOWN_KEY, "1");
      if (payment) writeSession(`${SHOWN_KEY}_payment`, "1");
      setTrigger(why);
      track("rescue_shown", { trigger: why, page });
    },
    [page],
  );

  // Back from a follow-up email: Imisi greets them in the chat (no card), once.
  useEffect(() => {
    if (!greetFollowUp || site.contactChannel !== "chat") return;
    const url = new URL(window.location.href);
    url.searchParams.delete("imisi");
    window.history.replaceState(
      window.history.state,
      "",
      `${url.pathname}${url.search}${url.hash}`,
    );
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (chatReady()) {
        window.clearInterval(timer);
        shownRef.current = true;
        writeSession(SHOWN_KEY, "1");
        track("rescue_followup_open", { page });
        startImisiRescue({
          reason: "followup",
          firstName: name,
          programme,
          page,
        });
      } else if (tries > 30) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
    // Runs once on arrival; name and programme are known from the page by then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [greetFollowUp]);

  // A payment that failed or was abandoned: show straight away (once the chat has loaded).
  useEffect(() => {
    if (!immediate) return;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (chatReady()) {
        window.clearInterval(timer);
        show(immediate);
      } else if (tries > 20) window.clearInterval(timer);
    }, 500);
    return () => window.clearInterval(timer);
  }, [immediate, show]);

  // Leaving signals, armed after a few seconds on the page.
  useEffect(() => {
    let armed = false;
    const arm = window.setTimeout(() => {
      armed = true;
    }, ARM_AFTER_MS);

    // Computers: the pointer leaves through the top of the window (towards the tabs or close button).
    const onMouseOut = (event: MouseEvent) => {
      if (!armed || event.relatedTarget || event.clientY > 0) return;
      show("exit_intent");
    };
    // Phones: they switched away for a while and came back.
    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (armed && hiddenAt && Date.now() - hiddenAt >= AWAY_MS) {
        show("phone_return");
      }
    };
    // Checkout: sitting still for a while.
    let idleTimer: number | undefined;
    const resetIdle = () => {
      if (!idleMs) return;
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => show("idle"), idleMs);
    };

    const finePointer = window.matchMedia?.("(pointer: fine)").matches ?? false;
    if (finePointer) document.addEventListener("mouseout", onMouseOut);
    document.addEventListener("visibilitychange", onVisibility);
    const activity = ["pointerdown", "keydown", "scroll"] as const;
    if (idleMs) {
      activity.forEach((type) =>
        window.addEventListener(type, resetIdle, { passive: true }),
      );
      resetIdle();
    }
    return () => {
      window.clearTimeout(arm);
      window.clearTimeout(idleTimer);
      document.removeEventListener("mouseout", onMouseOut);
      document.removeEventListener("visibilitychange", onVisibility);
      activity.forEach((type) => window.removeEventListener(type, resetIdle));
    };
  }, [idleMs, show]);

  const close = useCallback(() => {
    if (trigger) track("rescue_dismissed", { trigger, page });
    setTrigger(null);
  }, [trigger, page]);

  useEffect(() => {
    if (!trigger) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [trigger, close]);

  if (!trigger) return null;

  const choose = (reason: Exclude<RescueReason, "followup">) => {
    track("rescue_reason", { reason, trigger, page });
    setTrigger(null);
    startImisiRescue({ reason, firstName: name, programme, page });
  };

  return (
    <div
      role="dialog"
      aria-labelledby="imisi-rescue-text"
      className="imisi-rescue fixed inset-x-3 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[60] mx-auto max-w-sm shadow-modal sm:inset-x-auto sm:right-5 sm:mx-0"
    >
      <div className="imisi-rescue-inner bg-white p-4">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-primary-800 font-heading text-sm font-bold text-white"
          >
            {site.advisor.name.charAt(0)}
            <span className="imisi-live absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-success" />
          </span>
          <div className="flex-1 leading-tight">
            <p className="text-sm font-semibold text-neutral-900">
              {site.advisor.displayName}
            </p>
            <p className="text-xs text-success-dark">
              Online · replies straight away
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <p
          id="imisi-rescue-text"
          className="mt-3 rounded-2xl rounded-tl-sm bg-neutral-100 px-3 py-2 text-[15px] leading-snug text-neutral-900"
        >
          {rescueLine({ firstName: name, programme })}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CHOICES.map((choice) => (
            <button
              key={choice.reason}
              type="button"
              onClick={() => choose(choice.reason)}
              className="min-h-10 rounded-full border border-primary-200 bg-primary-50 px-3 text-sm font-medium text-primary-900 hover:border-primary-400 hover:bg-primary-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-700"
            >
              {choice.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
