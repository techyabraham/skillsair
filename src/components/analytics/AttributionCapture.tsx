"use client";

import { useEffect } from "react";
import { ATTRIBUTION_COOKIE, LAST_VISIT_COOKIE } from "@/lib/lead-session";
import { track } from "@/lib/analytics";
import { searchSource } from "@/lib/seo/referrer";

const MAX_AGE = 90 * 24 * 60 * 60;

/**
 * Where a visitor came from, in first-party cookies for 90 days: the first visit (sa_attr: the
 * full link, tracking tags, referring site) and the latest visit from an ad, a tagged link or
 * another site (sa_last). Both go with an application, a sign-up and a checkout, so the owner can
 * see where every lead and enrolment came from (backend docs/SOURCES.md).
 */
export function AttributionCapture() {
  useEffect(() => {
    // Organic search and AI-assistant visits, counted once per browser session.
    try {
      const source = searchSource(document.referrer);
      if (source && !sessionStorage.getItem("sa_seo_landing")) {
        sessionStorage.setItem("sa_seo_landing", "1");
        track("seo_landing", { source: source.name, kind: source.kind, path: window.location.pathname.slice(0, 200) });
      }
    } catch {
      // Best effort.
    }
    try {
      const params = new URLSearchParams(window.location.search);
      let referrer = "";
      try {
        if (document.referrer && new URL(document.referrer).host !== window.location.host) referrer = document.referrer;
      } catch {
        referrer = "";
      }
      const url = window.location.href.slice(0, 1000);
      const at = new Date().toISOString();
      const cookie = (name: string, value: unknown) => {
        document.cookie = `${name}=${encodeURIComponent(JSON.stringify(value))}; path=/; max-age=${MAX_AGE}; samesite=lax`;
      };

      // First visit: written once, kept for 90 days.
      if (!document.cookie.split("; ").some((row) => row.startsWith(`${ATTRIBUTION_COOKIE}=`))) {
        const utm = {
          source: params.get("utm_source") || undefined,
          medium: params.get("utm_medium") || undefined,
          campaign: params.get("utm_campaign") || undefined,
          content: params.get("utm_content") || undefined,
          term: params.get("utm_term") || undefined,
        };
        cookie(ATTRIBUTION_COOKIE, { utm, referrer: referrer.slice(0, 500), landingPath: window.location.pathname.slice(0, 500), url, at });
      }

      // Latest visit that came from somewhere: an ad or a tagged link, or another site.
      const tagged = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "fbclid", "gclid", "gbraid", "wbraid", "ttclid", "ref"].some((key) => params.has(key));
      if (tagged || referrer) cookie(LAST_VISIT_COOKIE, { url, referrer: referrer.slice(0, 500), at });
    } catch {
      // Attribution is best effort.
    }
  }, []);
  return null;
}
