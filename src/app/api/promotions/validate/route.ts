import { NextResponse } from "next/server";
import { getBaserowRows } from "@/lib/baserow";

interface PromoRow {
  code?: string;
  discount_percent?: number | string;
  applicable_tier?: string;
  active?: boolean;
}

export async function POST(req: Request) {
  try {
    const { code } = await req.json();
    const normalized = String(code || "").trim().toUpperCase();
    if (!normalized) {
      return NextResponse.json({ valid: false, message: "Enter a promo code." }, { status: 400 });
    }

    const rows = await getBaserowRows<PromoRow>(process.env.BASEROW_TABLE_PROMOTIONS);
    const match = rows.find(
      (r) => r.active && String(r.code || "").trim().toUpperCase() === normalized
    );

    if (match) {
      return NextResponse.json({
        valid: true,
        code: normalized,
        discountPercent: Number(match.discount_percent || 0),
        applicableTier: match.applicable_tier || "ALL",
      });
    }

    if (normalized === "LAUNCH20") {
      return NextResponse.json({
        valid: true,
        code: "LAUNCH20",
        discountPercent: 20,
        applicableTier: "ALL",
      });
    }

    return NextResponse.json(
      { valid: false, message: "Promo code not recognized or expired." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json({ valid: false, message: "Invalid request." }, { status: 400 });
  }
}
