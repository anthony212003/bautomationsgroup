import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getBaserowRows, createBaserowRow } from "@/lib/baserow";
import { getUserByEmail } from "@/lib/baserow-users";
import { purgeLogsOlderThan, recordActivity } from "@/lib/activity-log";

interface ModuleRow {
  id: number;
  module: string;
  title: string;
  status: string;
  payload: string;
  created_at: string;
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByEmail(session.user.email);
  const role = (session.user as { role?: string }).role || user?.role || "CLIENT";
  const tableId = process.env.BASEROW_TABLE_MODULES;
  if (!tableId) return NextResponse.json({ logs: [], retentionDays: 90 });

  const rows = await getBaserowRows<ModuleRow>(tableId);

  const retentionRow = rows.find((r) => r.module === "log_retention");
  let retentionDays = 90;
  if (retentionRow?.payload) {
    try {
      const parsed = JSON.parse(retentionRow.payload);
      if (parsed.retentionDays) retentionDays = Number(parsed.retentionDays);
    } catch {}
  }

  const logs = rows
    .filter((r) => r.module === "activity_log")
    .map((r) => {
      let data: Record<string, string> = {};
      try {
        data = r.payload ? JSON.parse(r.payload) : {};
      } catch {}
      return {
        id: r.id,
        action: r.title,
        category: r.status,
        created_at: r.created_at,
        ...data,
      };
    })
    .filter((entry) => {
      if (role === "ADMIN") return true;
      const actorEmail = (entry as { actorEmail?: string }).actorEmail?.toLowerCase();
      const company = (entry as { company?: string }).company?.toLowerCase();
      return (
        actorEmail === session.user?.email?.toLowerCase() ||
        (user?.company && company === user.company.toLowerCase())
      );
    })
    .reverse();

  return NextResponse.json({ logs, retentionDays });
}

export async function POST(req: Request) {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session?.user?.email || role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const tableId = process.env.BASEROW_TABLE_MODULES!;

  if (body.action === "set_retention") {
    const days = Math.max(7, Number(body.retentionDays || 90));
    await createBaserowRow(tableId, {
      module: "log_retention",
      title: "Retention Policy",
      status: "ACTIVE",
      payload: JSON.stringify({ retentionDays: days }),
      created_at: new Date().toISOString().split("T")[0],
    });
    const purged = body.purgeNow ? await purgeLogsOlderThan(days) : 0;
    await recordActivity({
      actorEmail: session.user.email,
      actorRole: "ADMIN",
      category: "SYSTEM",
      action: `Updated log retention to ${days} days (purged ${purged} expired entries)`,
    });
    return NextResponse.json({ ok: true, retentionDays: days, purged });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
