import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { stripe } from "@/lib/stripe";
import { getUserByEmail, updateUserRow } from "@/lib/baserow-users";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { amount } = await req.json();
  const numericAmount = Number(amount);
  if (!numericAmount || numericAmount < 10 || numericAmount > 5000) {
    return NextResponse.json(
      { error: "Top-up amount must be between $10 and $5,000" },
      { status: 400 }
    );
  }

  const user = await getUserByEmail(session.user.email);
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  let customerId = user.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: user.email,
      name: user.name,
      metadata: { baserow_user_id: String(user.id) },
    });
    customerId = customer.id;
    await updateUserRow(user.id, { stripe_customer_id: customerId });
  }

  const origin = req.headers.get("origin") || process.env.NEXTAUTH_URL || "https://bautomationsgroup.com";

  const checkoutSession = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: "payment",
    line_items: [
      {
        price_data: {
          currency: "usd",
          product_data: {
            name: "B Automations Usage Wallet Credits",
            description: "Prepaid credits for Twilio SMS, AI Voice minutes, and workflow runs",
          },
          unit_amount: Math.round(numericAmount * 100),
        },
        quantity: 1,
      },
    ],
    metadata: {
      type: "wallet_topup",
      baserow_user_id: String(user.id),
      topup_amount: String(numericAmount),
    },
    success_url: `${origin}/dashboard/wallet?success=1`,
    cancel_url: `${origin}/dashboard/wallet?canceled=1`,
  });

  return NextResponse.json({ url: checkoutSession.url });
}
