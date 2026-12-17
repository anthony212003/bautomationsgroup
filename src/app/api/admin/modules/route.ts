import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  getBaserowRows,
  createBaserowRow,
  updateBaserowRow,
  deleteBaserowRow,
} from "@/lib/baserow";

interface ModuleRow {
  id: number;
  module: string;
  title: string;
  status: string;
  payload: string;
  created_at: string;
}

async function isAdmin() {
  const session = await auth();
  return (session?.user as { role?: string })?.role === "ADMIN";
}

export async function GET(req: Request) {
  const mod = new URL(req.url).searchParams.get("module");
  const tableId = process.env.BASEROW_TABLE_MODULES;
  if (!tableId) return NextResponse.json([]);

  // Allow public read only for active calendar slots and published forms
  if (mod !== "calendar_public" && mod !== "forms_public" && !(await isAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const targetMod = mod?.replace("_public", "");
  const rows = await getBaserowRows<ModuleRow>(tableId);
  const filtered = targetMod ? rows.filter((r) => r.module === targetMod) : rows;

  return NextResponse.json(
    filtered.map((r) => {
      let parsed = {};
      try {
        parsed = r.payload ? JSON.parse(r.payload) : {};
      } catch {}
      return { ...r, data: parsed };
    })
  );
}

export async function POST(req: Request) {
  const body = await req.json();
  const { module, title, status, data, publicSubmit } = body;

  // Allow public booking/form submissions without admin login
  if (!publicSubmit && !(await isAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const tableId = process.env.BASEROW_TABLE_MODULES!;
  const created = await createBaserowRow<ModuleRow>(tableId, {
    module,
    title: title || "Untitled",
    status: status || "Active",
    payload: JSON.stringify(data || {}),
    created_at: new Date().toISOString().split("T")[0],
  });

  return NextResponse.json(created);
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { id, title, status, data } = await req.json();

  const patch: Record<string, unknown> = {};
  if (title !== undefined) patch.title = title;
  if (status !== undefined) patch.status = status;
  if (data !== undefined) patch.payload = JSON.stringify(data);

  const updated = await updateBaserowRow(process.env.BASEROW_TABLE_MODULES!, id, patch);
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const ok = await deleteBaserowRow(process.env.BASEROW_TABLE_MODULES!, id);
  return NextResponse.json({ deleted: ok });
}
