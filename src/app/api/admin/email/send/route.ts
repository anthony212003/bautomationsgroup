import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { sendDomainEmail } from "@/lib/mail";
import { createBaserowRow, updateBaserowRow } from "@/lib/baserow";

export async function POST(req: Request) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { draftId, to, cc, bcc, subject, body, label, threadId } = await req.json();
    if (!to || !subject || !body) {
      return NextResponse.json({ error: "To, subject, and body are required." }, { status: 400 });
    }

    const info = await sendDomainEmail({ to, cc, bcc, subject, text: body });

    const payload = JSON.stringify({
      folder: "sent",
      from: process.env.SMTP_FROM || "hello@bautomationsgroup.com",
      to,
      cc: cc || "",
      bcc: bcc || "",
      body,
      label: label || "Clients",
      read: true,
      starred: false,
      threadId: threadId || `thread_${Date.now()}`,
      messageId: info.messageId,
      sentAt: new Date().toISOString(),
    });

    const tableId = process.env.BASEROW_TABLE_MODULES!;
    const record = draftId
      ? await updateBaserowRow(tableId, draftId, { title: subject, status: "SENT", payload })
      : await createBaserowRow(tableId, {
          module: "email",
          title: subject,
          status: "SENT",
          payload,
          created_at: new Date().toISOString().split("T")[0],
        });

    return NextResponse.json({ ok: true, messageId: info.messageId, record });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to send email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
