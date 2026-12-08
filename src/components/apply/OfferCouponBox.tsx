"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { CouponBox } from "@/components/checkout/CouponBox";
import type { OfferCoupon } from "@/lib/offer";

/** The offer page's coupon box: applying a code reloads the offer with that code, so the price shown is the backend's. */
export function OfferCouponBox({ slug, coupon }: { slug: string; coupon: OfferCoupon | null | undefined }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <CouponBox
      coupon={coupon}
      busy={busy}
      onApply={(code) => {
        setBusy(true);
        router.push(`/apply/offer?programme=${encodeURIComponent(slug)}${code ? `&coupon=${encodeURIComponent(code)}` : ""}`);
        setTimeout(() => setBusy(false), 1500);
      }}
    />
  );
}
