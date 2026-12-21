import { NextResponse, type NextRequest } from "next/server";
import { chatConfigured, latestConversation, latestMessages, visitorToken } from "@/lib/chatwoot-widget";

export const dynamic = "force-dynamic";

/**
 * The Imisi start screen's "Recent conversation" card: the latest conversation's status and a
 * one-line preview of its last message. Empty when this browser hasn't chatted yet.
 */
export async function GET(req: NextRequest) {
  const token = visitorToken(req);
  if (!chatConfigured() || !token) return NextResponse.json({ conversation: null });
  try {
    const conversation = await latestConversation(token);
    if (!conversation) return NextResponse.json({ conversation: null });
    const messages = await latestMessages(token);
    const last = [...messages]
      .reverse()
      .find((message) => (message.message_type === 0 || message.message_type === 1) && (message.content ?? "").trim());
    return NextResponse.json(
      {
        conversation: {
          status: conversation.status,
          last: last
            ? {
                text: (last.content ?? "").replace(/\s+/g, " ").trim().slice(0, 140),
                fromVisitor: last.message_type === 0,
                at: last.created_at,
                by: last.message_type === 1 && last.sender?.type === "user" ? (last.sender.name ?? "SkillsAir team").split(" ")[0] : null,
              }
            : null,
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ conversation: null, error: "unavailable" }, { status: 200 });
  }
}
