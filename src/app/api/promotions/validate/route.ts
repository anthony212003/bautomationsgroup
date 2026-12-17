import { NextResponse } from "next/server";
export async function POST(req: Request) {
try {
const { code } = await req.json();
const normalized = String(code || "").trim().toUpperCase();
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
