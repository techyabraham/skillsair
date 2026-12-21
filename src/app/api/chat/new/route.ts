import { NextResponse, type NextRequest } from "next/server";
import { chatConfigured, endConversation, latestConversation, sameSite, startConversation, visitorToken } from "@/lib/chatwoot-widget";

export const dynamic = "force-dynamic";

/**
 * "Start a new conversation" on the Imisi start screen: ends the visitor's last conversation (if
 * Imisi was handling it) and starts a fresh one with their first message, which Imisi answers.
 * A conversation a team member is handling is left alone: the visitor continues that one.
 */
export async function POST(req: NextRequest) {
  if (!sameSite(req)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  if (!chatConfigured()) return NextResponse.json({ error: "chat_unavailable" }, { status: 503 });
  const token = visitorToken(req);
  if (!token) return NextResponse.json({ error: "no_chat_session" }, { status: 409 });

  const body = (await req.json().catch(() => null)) as { message?: unknown } | null;
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message || message.length > 1000) return NextResponse.json({ error: "invalid_message" }, { status: 400 });

  try {
    const current = await latestConversation(token);
    if (current?.status === "open") return NextResponse.json({ error: "person_handling" }, { status: 409 });
    if (current && current.status !== "resolved") await endConversation(token).catch(() => undefined);
    await startConversation(token, message, req.headers.get("referer") ?? "");
    return NextResponse.json({ started: true });
  } catch {
    return NextResponse.json({ error: "chat_unavailable" }, { status: 502 });
  }
}
