import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend-api";
import type { BillingStatus } from "@/lib/billing-status";

/** What the signed-in learner needs to pay for: renewals and unfinished enrolments (see lib/billing-status). */
export async function GET(req: NextRequest) {
  const upstream = await backendFetch(req, "billing/status").catch(() => null);
  if (!upstream) return NextResponse.json({ message: "Billing status is temporarily unavailable." }, { status: 502 });
  const payload = (await upstream.json().catch(() => null)) as { data?: BillingStatus; error?: { message?: string } } | null;
  if (!upstream.ok || !payload?.data) {
    return NextResponse.json({ message: payload?.error?.message || "Billing status unavailable." }, { status: upstream.ok ? 502 : upstream.status });
  }
  return NextResponse.json(payload.data, { headers: { "Cache-Control": "private, no-store" } });
}
