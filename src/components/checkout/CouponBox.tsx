"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatShortDate, type OfferCoupon } from "@/lib/offer";

/**
 * "Have a coupon?" The code is only ever a request: the backend checks it (dates, places left,
 * one use per learner) and the price shown comes back from the backend, so nothing here can change
 * what is charged. `onApply("")` removes the code.
 */
export function CouponBox({
  coupon,
  onApply,
  busy = false,
}: {
  coupon: OfferCoupon | null | undefined;
  onApply: (code: string) => void;
  busy?: boolean;
}) {
  const [draft, setDraft] = useState("");

  if (coupon?.applied) {
    return (
      <div className="rounded-xl bg-success-light p-4 text-sm text-success-dark" role="status">
        <p className="font-semibold">✓ Coupon {coupon.code} applied</p>
        <p className="mt-1">
          {coupon.remaining !== null ? `${coupon.remaining} ${coupon.remaining === 1 ? "place" : "places"} left` : ""}
          {coupon.remaining !== null && coupon.endsAt ? " · " : ""}
          {coupon.endsAt ? `ends ${formatShortDate(coupon.endsAt)}` : ""}
        </p>
        <button type="button" onClick={() => onApply("")} className="mt-2 font-medium underline underline-offset-2" disabled={busy}>
          Remove coupon
        </button>
      </div>
    );
  }

  return (
    <div>
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim()) onApply(draft.trim());
        }}
      >
        <label className="sr-only" htmlFor="coupon-code">Coupon code</label>
        <input
          id="coupon-code"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Coupon code"
          autoComplete="off"
          autoCapitalize="characters"
          maxLength={32}
          className="min-h-11 w-full rounded-xl border border-neutral-300 px-3 text-sm uppercase placeholder:normal-case"
        />
        <Button type="submit" variant="outline" size="md" loading={busy} disabled={!draft.trim()}>
          Apply
        </Button>
      </form>
      {coupon && !coupon.applied && coupon.message && (
        <p className="mt-2 text-sm text-error-dark" role="alert">{coupon.message}</p>
      )}
    </div>
  );
}
