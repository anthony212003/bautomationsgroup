import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { auth, BaserowUser } from "@/auth";
import {
  getBaserowRows,
  createBaserowRow,
  updateBaserowRow,
  deleteBaserowRow,
} from "@/lib/baserow";
import { recordActivity } from "@/lib/activity-log";

async function getAdminSession() {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const users = await getBaserowRows<BaserowUser>(process.env.BASEROW_TABLE_USERS);
  const safeUsers = users.map(({ password_hash: _, ...rest }) => rest);
  return NextResponse.json(safeUsers);
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const body = await req.json();
  const {
    name,
    email,
    password,
    company,
    role,
    plan_slug,
    billing_cycle,
    account_status,
    wallet_balance,
    active_promo,
    parent_account_email,
  } = body;

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Name, email, and password are required." }, { status: 400 });
  }

  const tableId = process.env.BASEROW_TABLE_USERS!;
  const existing = await getBaserowRows<BaserowUser>(tableId);
  if (existing.some((u) => u.email?.toLowerCase() === email.trim().toLowerCase())) {
    return NextResponse.json({ error: "Email already exists." }, { status: 409 });
  }

  const password_hash = await bcrypt.hash(password, 12);
  const created = await createBaserowRow<BaserowUser>(tableId, {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password_hash,
    company: company || "",
    role: role === "ADMIN" ? "ADMIN" : "CLIENT",
    plan_slug: plan_slug || "starter",
    billing_cycle: billing_cycle || "monthly",
    account_status: account_status || "ACTIVE",
    wallet_balance: Number(wallet_balance) || 0,
    active_promo: active_promo || "",
    parent_account_email: parent_account_email || "",
    preferred_payment: "stripe",
  });

  if (!created) return NextResponse.json({ error: "Failed to create user" }, { status: 500 });

  await recordActivity({
    actorEmail: session.user.email,
    actorRole: "ADMIN",
    company: company || "",
    category: "ACCOUNTS",
    action: `Created ${role === "ADMIN" ? "Admin" : "Client"} account for ${email}`,
  });

  const { password_hash: _, ...safeUser } = created;
  return NextResponse.json(safeUser);
}

export async function PATCH(req: Request) {
  const session = await getAdminSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const { id, ...updates } = await req.json();
  if (!id) return NextResponse.json({ error: "User ID required" }, { status: 400 });

  if (updates.newPassword) {
    updates.password_hash = await bcrypt.hash(updates.newPassword, 12);
    delete updates.newPassword;
  }

  const updated = await updateBaserowRow<BaserowUser>(
    process.env.BASEROW_TABLE_USERS!,
    id,
    updates
  );
  if (!updated) return NextResponse.json({ error: "Update failed" }, { status: 500 });

  await recordActivity({
    actorEmail: session.user.email,
    actorRole: "ADMIN",
    company: updated.company || "",
    category: "ACCOUNTS",
    action: `Updated account #${id} (${updated.email})`,
  });

  const { password_hash: _, ...safeUser } = updated;
  return NextResponse.json(safeUser);
}

export async function DELETE(req: Request) {
  const session = await getAdminSession();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "User ID required" }, { status: 400 });

  const ok = await deleteBaserowRow(process.env.BASEROW_TABLE_USERS!, id);
  await recordActivity({
    actorEmail: session.user.email,
    actorRole: "ADMIN",
    category: "ACCOUNTS",
    action: `Deleted account #${id}`,
  });
  return NextResponse.json({ deleted: ok });
}
