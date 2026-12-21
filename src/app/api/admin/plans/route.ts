import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { stripe } from "@/lib/stripe";
import {
  getBaserowRows,
  createBaserowRow,
  updateBaserowRow,
  deleteBaserowRow,
} from "@/lib/baserow";
import { recordActivity } from "@/lib/activity-log";

interface PlanRecord {
  id: number;
  slug?: string;
  name?: string;
  Name?: string;
  tagline?: string;
  monthly_price?: number | string;
  features?: string;
  featured?: boolean;
  Active?: boolean;
  stripe_product_id?: string;
}

async function getAdmin() {
  const session = await auth();
  if ((session?.user as { role?: string })?.role !== "ADMIN") return null;
  return session;
}

export async function GET() {
  if (!(await getAdmin())) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const rows = await getBaserowRows<PlanRecord>(process.env.BASEROW_TABLE_PLANS);
  return NextResponse.json(rows);
}

export async function POST(req: Request) {
  const session = await getAdmin();
  if (!session?.user?.email) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const body = await req.json();
  const name = String(body.name || "").trim();
  const slug = String(body.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-")).trim();

  let stripeProductId = "";
  try {
    const product = await stripe.products.create({
      name: `B Automations — ${name}`,
      metadata: { plan_slug: slug },
    });
    stripeProductId = product.id;
  } catch {}

  const created = await createBaserowRow<PlanRecord>(process.env.BASEROW_TABLE_PLANS!, {
    name,
    Name: name,
    slug,
    tagline: body.tagline || "",
    monthly_price: Number(body.monthly_price) || 0,
    features: body.features || "",
    featured: Boolean(body.featured),
    Active: body.Active !== false,
    stripe_product_id: stripeProductId,
  });

  await recordActivity({
    actorEmail: session.user.email,
    actorRole: "ADMIN",
    category: "PLANS",
    action: `Created billing plan "${name}" ($${body.monthly_price}/mo)`,
  });

  return NextResponse.json(created);
}

export async function PATCH(req: Request) {
  const session = await getAdmin();
  if (!session?.user?.email) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { id, ...updates } = await req.json();
  if (!id) return NextResponse.json({ error: "Plan ID required" }, { status: 400 });

  const tableId = process.env.BASEROW_TABLE_PLANS!;
  const existing = await getBaserowRows<PlanRecord>(tableId);
  const current = existing.find((p) => p.id === Number(id));

  if (updates.name !== undefined) {
    updates.Name = updates.name;
    // Sync updated Billing Plan Name with Stripe Product
    try {
      if (current?.stripe_product_id) {
        await stripe.products.update(current.stripe_product_id, {
          name: `B Automations — ${updates.name}`,
        });
      } else {
        const products = await stripe.products.search({
          query: `metadata['plan_slug']:'${updates.slug || current?.slug || ""}'`,
        });
        if (products.data[0]) {
          await stripe.products.update(products.data[0].id, {
            name: `B Automations — ${updates.name}`,
          });
          updates.stripe_product_id = products.data[0].id;
        }
      }
    } catch {}
  }

  const updated = await updateBaserowRow(tableId, id, updates);
  await recordActivity({
    actorEmail: session.user.email,
    actorRole: "ADMIN",
    category: "PLANS",
    action: `Updated billing plan #${id} (${updates.name || current?.name || ""})`,
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request) {
  const session = await getAdmin();
  if (!session?.user?.email) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const ok = await deleteBaserowRow(process.env.BASEROW_TABLE_PLANS!, id);
  return NextResponse.json({ deleted: ok });
}
