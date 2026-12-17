import { NextResponse } from "next/server";
import { createBaserowRow } from "@/lib/baserow";

export async function POST(req: Request) {
  const secret = process.env.CLOUDFLARE_EMAIL_WEBHOOK_SECRET;
  const authHeader = req.headers.get("authorization");

  if (secret && authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { from, to, subject, text, html, messageId } = await req.json();
    const tableId = process.env.BASEROW_TABLE_MODULES!;

    const created = await createBaserowRow(tableId, {
      module: "email",
      title: subject || "(No Subject)",
      status: "RECEIVED",
      payload: JSON.stringify({
        folder: "inbox",
        from: from || "unknown@sender.com",
        to: to || "hello@bautomationsgroup.com",
        body: text || html || "",
        label: "Leads",
        read: false,
        starred: false,
        threadId: `thread_${Date.now()}`,
        messageId: messageId || "",
        receivedAt: new Date().toISOString(),
      }),
      created_at: new Date().toISOString().split("T")[0],
    });

    return NextResponse.json({ ok: true, id: created?.id });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
