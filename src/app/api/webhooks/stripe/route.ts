import { NextResponse } from "next/server";
import Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { getBaserowRows, updateBaserowRow } from "@/lib/baserow";
import { BaserowUserRecord } from "@/lib/baserow-users";

export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: "Missing webhook signature or secret" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: `Webhook Error: ${msg}` }, { status: 400 });
  }

  const tableId = process.env.BASEROW_TABLE_USERS;
  if (!tableId) {
    return NextResponse.json({ error: "BASEROW_TABLE_USERS not set" }, { status: 500 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const metaType = session.metadata?.type;
    const userId = Number(session.metadata?.baserow_user_id || 0);

    if (userId > 0) {
      const users = await getBaserowRows<BaserowUserRecord>(tableId);
      const user = users.find((u) => u.id === userId);

      if (user && metaType === "wallet_topup") {
        const added = Number(session.metadata?.topup_amount || 0);
        if (added > 0) {
          const currentBalance = Number(user.wallet_balance || 0);
          await updateBaserowRow(tableId, userId, {
            wallet_balance: Number((currentBalance + added).toFixed(2)),
          });
        }
      }

      if (user && metaType === "subscription_signup") {
        await updateBaserowRow(tableId, userId, {
          account_status: "ACTIVE",
          plan_slug: session.metadata?.plan_slug || user.plan_slug,
          billing_cycle: session.metadata?.billing_cycle || user.billing_cycle,
          stripe_customer_id: String(session.customer || user.stripe_customer_id || ""),
        });

        if (process.env.N8N_WEBHOOK_URL) {
          await fetch(process.env.N8N_WEBHOOK_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              event: "new_client_activated",
              userId,
              email: user.email,
              name: user.name,
              company: user.company,
              plan: session.metadata?.plan_slug,
              billing: session.metadata?.billing_cycle,
            }),
          }).catch(() => null);
        }
      }
    }
  }

  if (
    event.type === "customer.subscription.updated" ||
    event.type === "customer.subscription.deleted"
  ) {
    const sub = event.data.object as Stripe.Subscription;
    const customerId = String(sub.customer);
    const users = await getBaserowRows<BaserowUserRecord>(tableId);
    const user = users.find((u) => u.stripe_customer_id === customerId);

    if (user) {
      const statusMap: Record<string, string> = {
        active: "ACTIVE",
        trialing: "TRIAL",
        past_due: "PAST_DUE",
        canceled: "CANCELED",
        unpaid: "SUSPENDED",
      };
      await updateBaserowRow(tableId, user.id, {
        account_status: statusMap[sub.status] || sub.status.toUpperCase(),
      });
    }
  }

  return NextResponse.json({ received: true });
}
