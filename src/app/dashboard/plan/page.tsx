"use client";

import { useEffect, useState } from "react";

interface PlanUser {
  plan_slug: string;
  billing_cycle: string;
  account_status: string;
  company: string;
}

const PLAN_DETAILS: Record<string, { label: string; features: string[] }> = {
  starter: {
    label: "Starter Automation Suite",
    features: [
      "Missed-Call Text Back & Lead Capture",
      "Unified CRM Inbox & Baserow Sync",
      "Standard Email & SMS Automations",
    ],
  },
  growth: {
    label: "Growth AI & Voice Suite",
    features: [
      "Everything in Starter",
      "24/7 AI Voice Receptionist & Appointment Booking",
      "Automated Review & Follow-Up Workflows",
    ],
  },
  enterprise: {
    label: "Enterprise Custom Operations",
    features: [
      "Everything in Growth",
      "Custom n8n Multi-System Workflows",
      "Dedicated Account Engineer & Priority SLA",
    ],
  },
};

export default function CurrentPlanPage() {
  const [user, setUser] = useState<PlanUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/user/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .finally(() => setLoading(false));
  }, []);
  async function openBillingPortal() {
    setRedirecting(true);
    setError(null);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Unable to open Stripe billing portal");
      }
      window.location.href = data.url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Portal error");
      setRedirecting(false);
    }
  }

  if (loading) return <div className="p-8 text-slate-400">Loading subscription details...</div>;
  if (!user) return <div className="p-8 text-red-400">Unable to load plan details.</div>;

  const slug = (user.plan_slug || "starter").toLowerCase();
  const activePlan = PLAN_DETAILS[slug] || {
    label: user.plan_slug || "Custom Plan",
    features: ["Active B Automations Group Client Workspace"],
  };
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 text-slate-100">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Current Plan & Contracts</h1>
        <p className="text-sm text-slate-400">
          Review your active tier, manage subscription billing, and access executed agreements.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-lg border bg-red-950/50 border-red-500/40 text-red-200 text-sm">
          {error}
        </div>
      )}

      <div className="bg-[#0B1426] border border-slate-800 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <span className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">
              Active Subscription
            </span>
            <h2 className="text-xl font-bold text-white mt-1">{activePlan.label}</h2>
            <p className="text-xs text-slate-400 mt-1 capitalize">
              Billing Cycle: {user.billing_cycle || "Monthly"} • Status:{" "}
              <span className="text-emerald-400 font-medium">
                {user.account_status || "Active"}
              </span>
            </p>
          </div>

          <button
            onClick={openBillingPortal}
            disabled={redirecting}
            className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm font-medium text-white disabled:opacity-50"
          >
            {redirecting ? "Opening Stripe..." : "Upgrade / Manage Plan"}
          </button>
        </div>

        <div>
          <h3 className="text-xs uppercase tracking-wider text-slate-400 mb-3">
            Included Entitlements
          </h3>
          <ul className="space-y-2 text-sm text-slate-200">
            {activePlan.features.map((feat) => (
              <li key={feat} className="flex items-center gap-2">
                <span className="text-cyan-400">✓</span> {feat}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-[#0B1426] border border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-purple-400">Service Agreement & MSA</h2>
          <p className="text-xs text-slate-400 mt-1">
            View, sign, or download your executed service contracts via B-DocSign.
          </p>
        </div>
        <a
          href="https://bautomationsgroup.com"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-medium text-white text-center"
        >
          Open B-DocSign Portal ↗
        </a>
      </div>
    </div>
  );
}
