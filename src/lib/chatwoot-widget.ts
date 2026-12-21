/**
 * Server-side calls to Chatwoot's chat-window (widget) API for the visitor in this browser, used
 * by the Imisi start screen (src/components/support/ImisiHome.tsx): the last conversation's
 * preview, and starting a new conversation.
 *
 * The widget keeps the visitor's token in the `cw_conversation` cookie on skillsair.com; Chatwoot
 * checks it (X-Auth-Token) together with the public website token. It only gives access to this
 * visitor's own chat, so nothing here is more powerful than the chat window itself.
 */
import type { NextRequest } from "next/server";

const BASE_URL = (process.env.NEXT_PUBLIC_CHATWOOT_URL ?? "").replace(/\/$/, "");
const WEBSITE_TOKEN = process.env.NEXT_PUBLIC_CHATWOOT_WEBSITE_TOKEN ?? "";

export const chatConfigured = () => Boolean(BASE_URL && WEBSITE_TOKEN);

export function visitorToken(req: NextRequest): string | null {
  const token = req.cookies.get("cw_conversation")?.value ?? "";
  return /^[A-Za-z0-9._-]{20,2000}$/.test(token) ? token : null;
}

export interface WidgetConversation {
  id: number;
  status: "open" | "pending" | "resolved" | "snoozed";
}

export interface WidgetMessage {
  id: number;
  content: string | null;
  message_type: number;
  content_type?: string;
  created_at: number;
  sender?: { name?: string; type?: string } | null;
}

async function widgetFetch<T>(token: string, path: string, init: { method?: string; body?: unknown } = {}): Promise<T | null> {
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetch(`${BASE_URL}/api/v1/widget${path}${separator}website_token=${encodeURIComponent(WEBSITE_TOKEN)}`, {
    method: init.method ?? "GET",
    headers: { "X-Auth-Token": token, "Content-Type": "application/json", Accept: "application/json" },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`chatwoot_widget_${response.status}`);
  const text = await response.text();
  return text ? (JSON.parse(text) as T) : null;
}

/** The visitor's latest conversation (the one the chat window shows), or null. */
export async function latestConversation(token: string): Promise<WidgetConversation | null> {
  const conversation = await widgetFetch<Partial<WidgetConversation>>(token, "/conversations");
  return conversation && typeof conversation.id === "number" && conversation.status ? (conversation as WidgetConversation) : null;
}

/** The latest conversation's most recent messages. */
export async function latestMessages(token: string): Promise<WidgetMessage[]> {
  const data = await widgetFetch<{ payload?: WidgetMessage[] }>(token, "/messages");
  return data?.payload ?? [];
}

/** Ends the latest conversation (needs "Allow users to end conversation" on the inbox). */
export async function endConversation(token: string): Promise<void> {
  await widgetFetch(token, "/conversations/toggle_status");
}

/** Starts a new conversation with the visitor's first message; Imisi answers it. */
export async function startConversation(token: string, content: string, refererUrl: string): Promise<void> {
  await widgetFetch(token, "/conversations", {
    method: "POST",
    body: { contact: {}, message: { content, timestamp: new Date().toString(), referer_url: refererUrl } },
  });
}

/** Same-site check for the routes that act for the visitor. */
export function sameSite(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === req.nextUrl.host || new URL(origin).host === (req.headers.get("host") ?? "");
  } catch {
    return false;
  }
}
