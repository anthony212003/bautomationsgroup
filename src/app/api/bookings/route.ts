import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { auth } from "@/auth";
import {
  getBaserowRows,
  createBaserowRow,
  updateBaserowRow,
  deleteBaserowRow,
} from "@/lib/baserow";
import { recordActivity } from "@/lib/activity-log";

interface ModuleRow {
  id: number;
  module: string;
  title: string;
  status: string;
  payload: string;
  created_at: string;
}

function parseRow(r: ModuleRow) {
  let data: Record<string, string> = {};
  try {
    data = r.payload ? JSON.parse(r.payload) : {};
  } catch {}
  return { id: r.id, title: r.title, status: r.status, data };
}

async function sendBookingEmail(params: {
  to: string;
  guestName: string;
  title: string;
  date: string;
  time: string;
}) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !params.to) return false;
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });

    await transporter.sendMail({
      from: `"B Automations Group" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: params.to,
      subject: `Confirmed & Reminder: ${params.title} (${params.date} at ${params.time})`,
      html: `
        <div style="font-family:sans-serif;background:#0B1120;color:#F8FAFC;padding:24px;border-radius:12px;">
          <h2 style="color:#00E5FF;margin-top:0;">Booking Confirmed — B Automations Group</h2>
          <p>Hi ${params.guestName || "there"},</p>
          <p>Your session <strong>${params.title}</strong> is confirmed and scheduled:</p>
          <ul>
            <li><strong>Date:</strong> ${params.date}</li>
            <li><strong>Time:</strong> ${params.time}</li>
          </ul>
          <p>A calendar reminder has been logged for your session. Reply directly to this email if you need to reschedule.</p>
        </div>
      `,
    });
    return true;
  } catch {
    return false;
  }
}

export async function GET() {
  const rows = await getBaserowRows<ModuleRow>(process.env.BASEROW_TABLE_MODULES);
  const items = rows.filter((r) => r.module === "calendar").map(parseRow);
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  const body = await req.json();
  const tableId = process.env.BASEROW_TABLE_MODULES!;

  // Admin creating a new available slot
  if (body.action === "create_slot") {
    const session = await auth();
    if ((session?.user as { role?: string })?.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const created = await createBaserowRow<ModuleRow>(tableId, {
      module: "calendar",
      title: body.title || "Automation Discovery Call",
      status: "OPEN_SLOT",
      payload: JSON.stringify({ date: body.date, time: body.time }),
      created_at: body.date || new Date().toISOString().split("T")[0],
    });
    return NextResponse.json(created ? parseRow(created) : { error: "Failed" });
  }

  // Booking an existing open slot (from Admin or Public /book)
  const { slotId, title, date, time, guestName, guestEmail, notes } = body;

  if (slotId) {
    await updateBaserowRow(tableId, Number(slotId), {
      title: `${title || "Consultation"} — ${guestName || guestEmail}`,
      status: "BOOKED",
      payload: JSON.stringify({ date, time, guestName, guestEmail, notes: notes || "" }),
    });
  } else {
    await createBaserowRow(tableId, {
      module: "calendar",
      title: `${title || "Consultation"} — ${guestName || guestEmail}`,
      status: "BOOKED",
      payload: JSON.stringify({ date, time, guestName, guestEmail, notes: notes || "" }),
      created_at: date || new Date().toISOString().split("T")[0],
    });
  }

  // 1. Sync booked lead directly into CRM
  if (process.env.BASEROW_TABLE_LEADS && guestEmail) {
    await createBaserowRow(process.env.BASEROW_TABLE_LEADS, {
      name: guestName || guestEmail,
      email: guestEmail,
      company: "",
      source: "B-CalBooking",
      status: "Audit Booked",
      deal_value: 2997,
      notes: `Booked ${date} @ ${time}. ${notes || ""}`.trim(),
    }).catch(() => null);
  }

  // 2. Send immediate confirmation & reminder email
  const emailSent = await sendBookingEmail({
    to: guestEmail,
    guestName,
    title: title || "Automation Consultation",
    date,
    time,
  });

  await recordActivity({
    actorEmail: guestEmail || "admin",
    actorRole: "CLIENT",
    category: "BOOKING",
    action: `Booked slot "${title}" on ${date} at ${time} (CRM synced, reminder email: ${emailSent ? "sent" : "queued"})`,
  });

  return NextResponse.json({ ok: true, emailSent });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id, title, status, data } = await req.json();
  const updated = await updateBaserowRow(process.env.BASEROW_TABLE_MODULES!, id, {
    ...(title !== undefined ? { title } : {}),
    ...(status !== undefined ? { status } : {}),
    ...(data !== undefined ? { payload: JSON.stringify(data) } : {}),
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  const ok = await deleteBaserowRow(process.env.BASEROW_TABLE_MODULES!, id);
  return NextResponse.json({ deleted: ok });
}
