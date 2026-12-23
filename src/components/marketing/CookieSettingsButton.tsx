"use client";

import { CONSENT_COOKIE } from "@/lib/analytics";

/** Forgets the cookie choice and reloads, so the cookie banner asks again. */
export function CookieSettingsButton() {
  return (
    <button
      type="button"
      onClick={() => {
        document.cookie = `${CONSENT_COOKIE}=; path=/; max-age=0; samesite=lax`;
        window.location.reload();
      }}
      className="inline-flex min-h-11 items-center rounded-xl border-2 border-primary-800 px-5 font-semibold text-primary-800 hover:bg-primary-50"
    >
      Change cookie settings
    </button>
  );
}
