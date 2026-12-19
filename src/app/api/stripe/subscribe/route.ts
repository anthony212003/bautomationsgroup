import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { stripe } from "@/lib/stripe";
import { getBaserowRows, createBaserowRow, updateBaserowRow } from "@/lib/baserow";
import { BaserowUserRecord } from "@/lib/baserow-users";

interface PlanRow {
  slug?: string;
  name?: string;
  Name?: string;
  monthly_price?: number | string;
  Active?: boolean;
}

interface PromoRow {
  code?: string;
  discount_percent?: number | string;
  applicable_tier?: string;
  active?: boolean;
}

const FALLBACK_PRICES: Record<string, { name: string; monthlyPrice: number }> = {
  starter: { name: "Growth Automation", monthlyPrice: 1497 },
  scale: { name: "Scale Infrastructure", monthlyPrice: 2997 },
  enterprise: { name: "Enterprise Dedicated", monthlyPrice: 5497 },
};

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const company = String(body.company || "").trim();
    const planSlug = String(body.plan || "scale").trim().toLowerCase();
    const billingCycle = body.billing === "annual" ? "annual" : "monthly";
    const promoCode = String(body.promo || "").trim().toUpperCase();

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        { error: "Name, valid email, and a password (min 8 chars) are required." },
        { status: 400 }
      );
    }

    const usersTable = process.env.BASEROW_TABLE_USERS!;
    const existingUsers = await getBaserowRows<BaserowUserRecord>(usersTable);
    if (existingUsers.some((u) => u.email?.toLowerCase() === email)) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    // Resolve plan pricing from Baserow or fallback
    const planRows = await getBaserowRows<PlanRow>(process.env.BASEROW_TABLE_PLANS);
    const matchedPlan = planRows.find(
      (p) => p.Active && String(p.slug || "").toLowerCase() === planSlug
    );
    const planName =
      matchedPlan?.name ||
      matchedPlan?.Name ||
      FALLBACK_PRICES[planSlug]?.name ||
      "Automation Plan";
    let monthlyPrice = Number(
      matchedPlan?.monthly_price || FALLBACK_PRICES[planSlug]?.monthlyPrice || 1497
    );

    if (billingCycle === "annual") {
      monthlyPrice = Math.round(monthlyPrice * 0.85);
    }

    if (promoCode) {
      const promos = await getBaserowRows<PromoRow>(process.env.BASEROW_TABLE_PROMOTIONS);
      const promo = promos.find(
        (p) => p.active && String(p.code || "").trim().toUpperCase() === promoCode
      );
      const discount = promo
        ? Number(promo.discount_percent || 0)
        : promoCode === "LAUNCH20"
        ? 20
        : 0;
      const tier = promo?.applicable_tier || "ALL";
      if (discount > 0 && (tier === "ALL" || tier.toLowerCase() === planSlug)) {
        monthlyPrice = Math.round(monthlyPrice * (1 - discount / 100));
      }
    }

    const customer = await stripe.customers.create({
      email,
      name,
      metadata: { company, plan_slug: planSlug },
    });

    const password_hash = await bcrypt.hash(password, 12);
    const createdUser = await createBaserowRow<BaserowUserRecord>(usersTable, {
      name,
      email,
      password_hash,
      company,
      role: "CLIENT",
      plan_slug: planSlug,
      billing_cycle: billingCycle,
      account_status: "PENDING_PAYMENT",
      wallet_balance: 0,
      preferred_payment: "stripe",
      stripe_customer_id: customer.id,
    });

    if (!createdUser) {
      return NextResponse.json({ error: "Unable to create user record." }, { status: 500 });
    }

    // Also log lead in CRM table if configured
    if (process.env.BASEROW_TABLE_LEADS) {
      await createBaserowRow(process.env.BASEROW_TABLE_LEADS, {
        name,
        email,
        company,
        source: `Signup (${planName} - ${billingCycle})`,
        status: "Checkout Started",
      }).catch(() => null);
    }

    const origin =
      req.headers.get("origin") || process.env.NEXTAUTH_URL || "https://bautomationsgroup.com";

    const unitAmount =
      billingCycle === "annual" ? monthlyPrice * 12 * 100 : monthlyPrice * 100;

    const checkoutSession = await stripe.checkout.sessions.create({
      customer: customer.id,
      mode: "subscription",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `B Automations — ${planName}`,
              description:
                billingCycle === "annual"
                  ? "Annual Subscription (15% Savings Applied)"
                  : "Monthly Subscription",
            },
            unit_amount: Math.max(unitAmount, 100),
            recurring: {
              interval: billingCycle === "annual" ? "year" : "month",
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        type: "subscription_signup",
        baserow_user_id: String(createdUser.id),
        plan_slug: planSlug,
        billing_cycle: billingCycle,
      },
      success_url: `${origin}/login?activated=1`,
      cancel_url: `${origin}/signup?plan=${planSlug}&canceled=1`,
    });

    await updateBaserowRow(usersTable, createdUser.id, {
      stripe_customer_id: customer.id,
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Subscription checkout failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
