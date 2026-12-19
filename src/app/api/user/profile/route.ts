import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getUserByEmail, updateUserRow } from "@/lib/baserow-users";

export async function GET() {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserByEmail(session.user.email);
  if (!user) {
    return NextResponse.json({ error: "User record not found" }, { status: 404 });
  }

  const { password_hash, ...safeUser } = user;
  return NextResponse.json({ user: safeUser });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const user = await getUserByEmail(session.user.email);
  if (!user) {
    return NextResponse.json({ error: "User record not found" }, { status: 404 });
  }

  const phoneChanged = body.phone !== undefined && body.phone !== (user.phone || "");

  const updated = await updateUserRow(user.id, {
    name: body.name ?? user.name,
    company: body.company ?? user.company,
    phone: body.phone ?? user.phone ?? "",
    phone_verified: phoneChanged ? false : Boolean(user.phone_verified),
    two_factor_enabled:
      typeof body.two_factor_enabled === "boolean"
        ? body.two_factor_enabled
        : Boolean(user.two_factor_enabled),
  });

  if (!updated) {
    return NextResponse.json({ error: "Failed to update Baserow user" }, { status: 500 });
  }

  const { password_hash, ...safeUser } = updated;
  return NextResponse.json({ user: safeUser });
}
