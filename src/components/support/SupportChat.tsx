"use client";

/**
 * The support chat bubble (self-hosted Chatwoot): "Chat with Imisi". Imisi (the AI agent) answers
 * first and hands hard cases to the team. It replaced the floating WhatsApp button. Signed-in learners are identified with a server-signed identity, so the
 * assistant can help with their own account. Nothing loads unless both public settings are set.
 *
 * Settings (build variables): NEXT_PUBLIC_CHATWOOT_URL, NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN.
 * The website token is public by design (it only opens the widget); the identity-validation
 * token stays on the backend (see /api/support/chat-identity).
 */
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { hidesTabBar } from "@/components/layout/LearnerTabBar";
import { ImisiHome } from "@/components/support/ImisiHome";

const BASE_URL = (process.env.NEXT_PUBLIC_CHATWOOT_URL ?? "").replace(/\/$/, "");
const WEBSITE_TOKEN = process.env.NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN ?? "";

interface ChatwootApi {
  setUser(identifier: string, user: { name?: string; email?: string; identifier_hash: string }): void;
  reset(): void;
  toggleBubbleVisibility(visibility: "show" | "hide"): void;
}

declare global {
  interface Window {
    chatwootSettings?: Record<string, unknown>;
    chatwootSDK?: { run(options: { websiteToken: string; baseUrl: string }): void };
    $chatwoot?: ChatwootApi;
  }
}

/** Pages where the bubble would sit over the page's own controls (lesson player, exam). */
const hideOn = (path: string) => hidesTabBar(path);
/** Learner pages with the bottom tab bar on phones: lift the bubble above it. */
const raiseOn = (path: string) => path.startsWith("/dashboard") && !hidesTabBar(path);

export function SupportChat() {
  const { user, isLoading } = useAuth();
  const pathname = usePathname() ?? "";
  const [ready, setReady] = useState(false);
  const identified = useRef<string | null>(null);

  // Load the widget once, when the browser is idle, so it never slows the first paint.
  useEffect(() => {
    if (!BASE_URL || !WEBSITE_TOKEN) return;
    const onReady = () => setReady(true);
    window.addEventListener("chatwoot:ready", onReady);
    if (window.$chatwoot) setReady(true);

    let cancelled = false;
    const load = () => {
      if (cancelled || document.getElementById("chatwoot-sdk")) return;
      window.chatwootSettings = {
        position: "right",
        type: "standard",
        launcherTitle: "Chat with Imisi",
        locale: "en",
        // Shown at the top of the chat window. The same line whether or not a team member is
        // online: Imisi answers every message straight away.
        availableMessage: "Questions? Chat with Imisi",
        unavailableMessage: "Questions? Chat with Imisi",
      };
      const script = document.createElement("script");
      script.id = "chatwoot-sdk";
      script.src = `${BASE_URL}/packs/js/sdk.js`;
      script.async = true;
      script.onload = () => window.chatwootSDK?.run({ websiteToken: WEBSITE_TOKEN, baseUrl: BASE_URL });
      document.body.appendChild(script);
    };
    const idle = window.requestIdleCallback ?? ((callback: () => void) => window.setTimeout(callback, 2000));
    const handle = idle(load);
    return () => {
      cancelled = true;
      window.removeEventListener("chatwoot:ready", onReady);
      if (window.cancelIdleCallback && typeof handle === "number") window.cancelIdleCallback(handle);
    };
  }, []);

  // Tell the chat who is signed in; forget them on logout (or before another learner signs in).
  useEffect(() => {
    if (!ready || isLoading || !window.$chatwoot) return;
    const chat = window.$chatwoot;
    if (!user) {
      if (identified.current) {
        chat.reset();
        identified.current = null;
      }
      return;
    }
    let cancelled = false;
    void (async () => {
      const response = await fetch("/api/support/chat-identity", { cache: "no-store" }).catch(() => null);
      if (cancelled || !response?.ok) return;
      const identity = (await response.json().catch(() => null)) as { identifier?: string; identifierHash?: string; name?: string; email?: string } | null;
      if (cancelled || !identity?.identifier || !identity.identifierHash) return;
      if (identified.current === identity.identifier) return;
      if (identified.current) chat.reset();
      chat.setUser(identity.identifier, { name: identity.name, email: identity.email, identifier_hash: identity.identifierHash });
      identified.current = identity.identifier;
    })();
    return () => {
      cancelled = true;
    };
  }, [ready, isLoading, user]);

  // Hide over the lesson player and exams; lift above the learner tab bar on phones.
  useEffect(() => {
    if (!ready || !window.$chatwoot) return;
    window.$chatwoot.toggleBubbleVisibility(hideOn(pathname) ? "hide" : "show");
  }, [ready, pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle("sa-chat-raised", raiseOn(pathname));
  }, [pathname]);

  // Tapping the chat button opens Imisi's start screen (recent conversation, or start a new one).
  return <ImisiHome enabled={ready && !hideOn(pathname)} />;
}
