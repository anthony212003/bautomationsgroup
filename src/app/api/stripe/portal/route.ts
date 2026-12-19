import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { stripe } from "@/lib/stripe";
import { getUserByEmail, updateUserRow } from "@/lib/baserow-users";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  const portalSession = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${origin}/dashboard/plan`,
  });

  return NextResponse.json({ url: portalSession.url });
}
