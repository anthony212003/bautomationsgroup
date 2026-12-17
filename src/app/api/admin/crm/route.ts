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
  const leads = await getBaserowRows(process.env.BASEROW_TABLE_LEADS);
  return NextResponse.json(leads);
}

export async function POST(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = await req.json();
  const created = await createBaserowRow(process.env.BASEROW_TABLE_LEADS!, {
    name: body.name,
    email: body.email,
    phone: body.phone || "",
    company: body.company || "",
    interest: body.interest || "Custom AI Agents",
    message: body.message || "",
    status: body.status || "New Inquiry",
    source: "Admin Manual Entry",
  });
  return NextResponse.json(created);
}

export async function PATCH(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id, ...updates } = await req.json();
  const updated = await updateBaserowRow(process.env.BASEROW_TABLE_LEADS!, id, updates);
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  const ok = await deleteBaserowRow(process.env.BASEROW_TABLE_LEADS!, id);
  return NextResponse.json({ deleted: ok });
}
