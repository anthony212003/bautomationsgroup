import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  getBaserowRows,
  createBaserowRow,
  updateBaserowRow,
  deleteBaserowRow,
} from "@/lib/baserow";

async function requireAdmin() {
  const session = await auth();
  return (session?.user as { role?: string })?.role === "ADMIN";
}

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const promos = await getBaserowRows(process.env.BASEROW_TABLE_PROMOTIONS);
  return NextResponse.json(promos);
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { code, discount_percent, applicable_tier } = await req.json();
  const created = await createBaserowRow(process.env.BASEROW_TABLE_PROMOTIONS!, {
    code: String(code).trim().toUpperCase(),
    discount_percent: Number(discount_percent) || 10,
    applicable_tier: applicable_tier || "ALL",
    active: true,
  });
  return NextResponse.json(created);
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id, active } = await req.json();
  const updated = await updateBaserowRow(process.env.BASEROW_TABLE_PROMOTIONS!, id, { active });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  const ok = await deleteBaserowRow(process.env.BASEROW_TABLE_PROMOTIONS!, id);
  return NextResponse.json({ deleted: ok });
}
