import { getBaserowRows } from "./baserow";

export interface LegalDoc {
  id?: number;
  slug: string;
  title: string;
  content: string;
  last_updated: string;
}

const DEFAULTS: Record<string, LegalDoc> = {
  terms: {
    slug: "terms",
    title: "Terms & Conditions",
    last_updated: "2026-12-16",
    content: "Welcome to B Automations Group. By accessing our website, AI agents, or self-hosted automation workflows, you agree to these Terms & Conditions.\n\n1. Services: We provide custom AI agent engineering, n8n workflow automation, and managed cloud integrations.\n2. Subscriptions: Plans renew monthly or annually per your selected billing cycle.\n3. Acceptable Use: Clients agree not to use deployed automations for unlawful outreach or spam.",
  },
  privacy: {
    slug: "privacy",
    title: "Privacy Policy",
    last_updated: "2026-12-16",
    content: "B Automations Group respects your data sovereignty.\n\n1. Data We Collect: Account registration details, billing metadata, and workflow configuration parameters.\n2. Self-Hosted Security: Client workflows and records are stored on dedicated self-hosted infrastructure.\n3. Contact: For privacy requests, contact support@bautomationsgroup.com.",
  },
  cookies: {
    slug: "cookies",
    title: "Cookie Policy",
    last_updated: "2026-12-16",
    content: "We use essential session cookies to keep you signed in to the Client Portal and Admin Console, plus optional analytics preferences you control below.",
  },
};

export async function getLegalDocument(slug: string): Promise<LegalDoc> {
  const rows = await getBaserowRows<LegalDoc>(process.env.BASEROW_TABLE_LEGAL);
  const match = rows.find((r) => r.slug === slug);
  return match && match.content ? match : DEFAULTS[slug] || DEFAULTS.terms;
}
