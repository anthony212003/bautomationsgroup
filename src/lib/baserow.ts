const BASEROW_URL = (process.env.BASEROW_URL || "").replace(/\/$/, "");
const BASEROW_TOKEN = process.env.BASEROW_API_TOKEN || "";

function headers() {
  return {
    Authorization: `Token ${BASEROW_TOKEN}`,
    "Content-Type": "application/json",
  };
}

export async function getBaserowRows<T = Record<string, unknown>>(tableId?: string): Promise<T[]> {
  if (!tableId || !BASEROW_URL) return [];
  const res = await fetch(`${BASEROW_URL}/api/database/rows/table/${tableId}/?user_field_names=true`, {
    headers: headers(),
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results || []) as T[];
}

export async function createBaserowRow<T = Record<string, unknown>>(
  tableId: string,
  payload: Record<string, unknown>
): Promise<T | null> {
  const res = await fetch(`${BASEROW_URL}/api/database/rows/table/${tableId}/?user_field_names=true`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

export async function updateBaserowRow<T = Record<string, unknown>>(
  tableId: string,
  rowId: number | string,
  payload: Record<string, unknown>
): Promise<T | null> {
  const res = await fetch(`${BASEROW_URL}/api/database/rows/table/${tableId}/${rowId}/?user_field_names=true`, {
    method: "PATCH",
    headers: headers(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

export async function deleteBaserowRow(tableId: string, rowId: number | string): Promise<boolean> {
  const res = await fetch(`${BASEROW_URL}/api/database/rows/table/${tableId}/${rowId}/`, {
    method: "DELETE",
    headers: headers(),
  });
  return res.ok;
}
