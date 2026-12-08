import { describe, expect, it } from "vitest";
import { chargeFor, nairaExact, paystackFee } from "./paystack-fee";

/**
 * The checkout shows these figures before the learner pays; the backend charges the same ones
 * (skillsair-backend src/lib/charges.ts). If either side drifts, a learner is shown one amount
 * and billed another, so the owner's price table is pinned here.
 */
describe("year-end cohort charges", () => {
  it("legacy ₦2,000: no VAT, ₦2,031 on Paystack", () => {
    expect(chargeFor(2000, { vat: false })).toEqual({ price: 2000, vat: 0, vatRate: 0, fee: 31, total: 2031 });
  });
  it("current ₦3,000: VAT ₦225, fee ₦151, ₦3,376 in all", () => {
    expect(chargeFor(3000, { vat: true })).toEqual({ price: 3000, vat: 225, vatRate: 0.075, fee: 151, total: 3376 });
  });
  it("coupon ₦2,500: VAT ₦187.50, fee ₦142.50, ₦2,830 in all", () => {
    expect(chargeFor(2500, { vat: true })).toEqual({ price: 2500, vat: 187.5, vatRate: 0.075, fee: 142.5, total: 2830 });
  });
  it("standard ₦100,000 once (₦109,239) and ₦40,000 a month (₦43,757)", () => {
    expect(chargeFor(100_000, { vat: true }).total).toBe(109_239);
    expect(chargeFor(40_000, { vat: true }).total).toBe(43_757);
  });
  it("the Paystack fee is capped at ₦2,000", () => {
    expect(paystackFee(1_000_000)).toBe(2000);
  });
  it("shows kobo only when there are kobo", () => {
    expect(nairaExact(225)).toBe("₦225");
    expect(nairaExact(187.5)).toBe("₦187.50");
  });
});
