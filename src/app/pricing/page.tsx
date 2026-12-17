import Navbar from "@/components/Navbar";
import PricingGrid, { PlanTier } from "@/components/pricinggrid";

const DEFAULT_PLANS: PlanTier[] = [
  {
    id: "starter",
    slug: "starter",
    name: "Growth Automation",
    tagline: "Essential AI workflows and CRM sync for scaling teams.",
    monthlyPrice: 1497,
    features: [
      "Up to 3 Custom n8n Enterprise Workflows",
      "24/7 AI Lead Qualification & Intake Agent",
      "CRM, Email & Calendar Bi-Directional Sync",
      "Monthly Workflow Optimization & Monitoring",
    ],
  },
  {
    id: "scale",
    slug: "scale",
    name: "Scale Infrastructure",
    tagline: "Full-stack AI voice, SMS, and multi-agent operations.",
    monthlyPrice: 2997,
    featured: true,
    features: [
      "Unlimited Custom n8n Workflows & API Pipelines",
      "AI Voice Receptionist + Automated Twilio SMS",
      "Custom Knowledge-Base Support & Ops Agents",
      "Automated Document Signing & Billing Triggers",
      "Priority Slack Engineering Channel",
    ],
  },
  {
    id: "enterprise",
    slug: "enterprise",
    name: "Enterprise Dedicated",
    tagline: "Self-hosted private AI infrastructure & custom SLAs.",
    monthlyPrice: 5497,
    features: [
      "Dedicated Self-Hosted n8n & Private LLM Nodes",
      "Custom Multi-Department AI Agent Swarm",
      "Full ERP, Compliance & Custom Webhook Engineering",
      "Dedicated Solutions Architect & 99.9% SLA",
    ],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-14 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[#00E5FF]">
            // TRANSPARENT INFRASTRUCTURE TIERS
          </p>
          <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
            Enterprise Automation Plans
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#F8FAFC]/70">
            Deploy custom AI agents, voice systems, and zero-latency n8n pipelines engineered to replace manual bottlenecks.
          </p>
        </div>
        <PricingGrid plans={DEFAULT_PLANS} />
      </main>
    </div>
  );
}
