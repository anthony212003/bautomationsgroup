import { createBaserowRow, getBaserowRows, deleteBaserowRow } from "@/lib/baserow";

export interface ActivityLogEntry {
  id: number;
  module: string;
  title: string;
  status: string;
  payload: string;
  created_at: string;
}

export async function recordActivity(params: {
  actorEmail: string;
  actorRole: string;
  company?: string;
  category: string;
  action: string;
  details?: string;
}) {
  const tableId = process.env.BASEROW_TABLE_MODULES;
  if (!tableId) return;

  await createBaserowRow(tableId, {
    module: "activity_log",
    title: params.action,
    status: params.category.toUpperCase(),
    payload: JSON.stringify({
      actorEmail: params.actorEmail,
      actorRole: params.actorRole,
      company: params.company || "",
      details: params.details || "",
      timestamp: new Date().toISOString(),
    }),
    created_at: new Date().toISOString().split("T")[0],
  }).catch(() => null);
}

export async function purgeLogsOlderThan(days: number): Promise<number> {
  const tableId = process.env.BASEROW_TABLE_MODULES;
  if (!tableId || days <= 0) return 0;

  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  const rows = await getBaserowRows<ActivityLogEntry>(tableId);
  let deleted = 0;

  for (const row of rows) {
    if (row.module !== "activity_log") continue;
    const rowTime = new Date(row.created_at || 0).getTime();
    if (rowTime && rowTime < cutoff) {
      const ok = await deleteBaserowRow(tableId, row.id);
      if (ok) deleted++;
    }
  }
  return deleted;
}
