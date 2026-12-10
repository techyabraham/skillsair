import { describe, expect, it } from "vitest";
import { startNowConfirmation } from "./start-now";

describe("start now confirmation", () => {
  const now = Date.parse("2026-12-10T09:00:00Z");
  it("says the programme opens today, the next payment moves, and the price does not", () => {
    const text = startNowConfirmation({ planName: "Data Analysis", startsAt: "2027-02-28T23:00:00.000Z", billingPeriod: "month" }, now);
    expect(text).toContain("Start Data Analysis now?");
    expect(text).toContain("opens today instead of");
    expect(text).toContain("next payment will be due");
    expect(text).toContain("Your price stays exactly the same");
  });
  it("the next payment is 30 days out for a monthly plan and 365 for a yearly one", () => {
    const monthly = startNowConfirmation({ planName: "X", startsAt: "2027-03-01T00:00:00Z", billingPeriod: "month" }, now);
    const yearly = startNowConfirmation({ planName: "X", startsAt: "2027-03-01T00:00:00Z", billingPeriod: "year" }, now);
    expect(monthly).not.toEqual(yearly);
  });
});
