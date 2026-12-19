import { getBaserowRows, updateBaserowRow } from "@/lib/baserow";

export interface BaserowUserRecord {
  id: number;
  name: string;
  email: string;
  password_hash?: string;
  company: string;
  phone?: string;
  role: "ADMIN" | "CLIENT";
  plan_slug: string;
  billing_cycle: string;
  account_status: string;
  wallet_balance: number;
  preferred_payment: string;
  email_verified?: boolean;
  phone_verified?: boolean;
  two_factor_enabled?: boolean;
  stripe_customer_id?: string;
}

export async function getUserByEmail(email: string): Promise<BaserowUserRecord | null> {
  const users = await getBaserowRows<BaserowUserRecord>(process.env.BASEROW_TABLE_USERS);
  return users.find((u) => u.email?.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function updateUserRow(
  rowId: number,
  payload: Partial<BaserowUserRecord>
): Promise<BaserowUserRecord | null> {
  const tableId = process.env.BASEROW_TABLE_USERS;
  if (!tableId) throw new Error("BASEROW_TABLE_USERS is not configured");
  return updateBaserowRow<BaserowUserRecord>(tableId, rowId, payload as Record<string, unknown>);
}
