import { NextRequest, NextResponse } from "next/server";
import { backendFetch } from "@/lib/backend-api";

/** The all-access test account's certificate preview (a PDF drawn by the backend, never stored). */
export async function GET(req: NextRequest, { params }: { params: { courseId: string } }) {
  if (!/^\d+$/.test(params.courseId)) return NextResponse.json({ message: "Invalid programme." }, { status: 400 });
  const upstream = await backendFetch(req, `courses/${params.courseId}/certificate-preview`);
  if (!upstream.ok) {
    const body = (await upstream.json().catch(() => null)) as { error?: { message?: string } } | null;
    return NextResponse.json({ message: body?.error?.message || "Couldn't draw the certificate preview." }, { status: upstream.status });
  }
  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": upstream.headers.get("content-disposition") || "inline",
      "Cache-Control": "private, no-store",
    },
  });
}
