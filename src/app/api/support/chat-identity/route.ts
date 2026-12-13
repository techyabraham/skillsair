import { NextRequest, NextResponse } from "next/server";
import { backendFetch, backendPayload, backendToken } from "@/lib/backend-api";

interface ChatIdentity {
  identifier: string;
  identifierHash: string;
  name: string;
  email: string;
}

/**
 * The signed-in learner's identity for the support chat widget. The backend signs it with the
 * website inbox's identity-validation token, which never reaches the browser.
 */
export async function GET(req: NextRequest) {
  if (!backendToken(req)) return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
  const upstream = await backendFetch(req, "support/chat-identity", { cache: "no-store" });
  if (!upstream.ok) {
    return NextResponse.json({ message: "Chat identity unavailable" }, { status: upstream.status === 401 ? 401 : 503 });
  }
  try {
    const identity = await backendPayload<ChatIdentity>(upstream);
    return NextResponse.json(identity, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "Chat identity unavailable" }, { status: 503 });
  }
}
