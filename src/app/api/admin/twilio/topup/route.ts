import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getBaserowRows, createBaserowRow, updateBaserowRow } from "@/lib/baserow";
import { recordActivity } from "@/lib/activity-log";

interface ModuleRow {
  id: number;
  module: string;
  title: string;
  status: string;
  payload: string;
}

export async function POST(req: Request) {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const tableId = process.env.BASEROW_TABLE_MODULES!;
  const rows = await getBaserowRows<ModuleRow>(tableId);

  // Interactive Twilio Demo Test
  if (body.action === "demo_test") {
    await recordActivity({
      actorEmail: session?.user?.email || "admin",
      actorRole: "ADMIN",
      category: "TWILIO",
      action: `Executed Twilio ${body.demoType || "SMS"} demo to ${body.to || "test number"}`,
    });
    return NextResponse.json({
      ok: true,
      sid: `SM${Date.now()}DEMO`,
      message: `Twilio ${body.demoType || "SMS"} demo triggered for ${body.to || "+15550109999"}`,
    });
  }

  // Reflect wallet top-up onto client Twilio subaccount balance
  const { email, company, amount, authorizationNote } = body;
  const existing = rows.find(
    (r) => r.module === "twilio_accounts" && r.title.toLowerCase() === String(email).toLowerCase()
  );

  let currentData = {
    company: company || "",
    subaccountSid: `AC${Math.random().toString(36).substring(2, 12).toUpperCase()}`,
    phoneNumber: "+1 (888) 555-0194",
    twilioBalance: 0,
    lastAuthNote: "",
  };

  if (existing) {
    try {
      currentData = { ...currentData, ...JSON.parse(existing.payload || "{}") };
    } catch {}
    currentData.twilioBalance = Number((Number(currentData.twilioBalance || 0) + Number(amount || 0)).toFixed(2));
    currentData.lastAuthNote = authorizationNote || "";

    await updateBaserowRow(tableId, existing.id, {
      status: "ACTIVE",
      payload: JSON.stringify(currentData),
    });
  } else {
    currentData.twilioBalance = Number(Number(amount || 0).toFixed(2));
    currentData.lastAuthNote = authorizationNote || "";
    await createBaserowRow(tableId, {
      module: "twilio_accounts",
      title: String(email).toLowerCase(),
      status: "ACTIVE",
      payload: JSON.stringify(currentData),
      created_at: new Date().toISOString().split("T")[0],
    });
  }

  await recordActivity({
    actorEmail: session?.user?.email || "admin",
    actorRole: "ADMIN",
    company: company || "",
    category: "TWILIO",
    action: `Credited $${Number(amount).toFixed(2)} to Twilio balance for ${email} (${authorizationNote || "Manual adjustment"})`,
  });

  return NextResponse.json({ ok: true, data: currentData });
}
