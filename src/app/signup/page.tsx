"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { CircuitBLogo } from "@/components/CircuitBLogo";

function SignupForm() {
  const params = useSearchParams();
  const initialPlan = params.get("plan") || "scale";
  const initialBilling = params.get("billing") === "annual" ? "annual" : "monthly";
  const initialPromo = params.get("promo") || "";
  const canceled = params.get("canceled") === "1";

  const [form, setForm] = useState({
    name: "",
    company: "",
    email: "",
    password: "",
    plan: initialPlan,
    billing: initialBilling,
    promo: initialPromo,
  });
  const [error, setError] = useState(
    canceled ? "Checkout was canceled. You can review your details and continue below." : ""
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/stripe/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Unable to start subscription checkout.");
      }
      window.location.href = data.url;
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed.");
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#131C31] p-8 shadow-2xl">
      <Link href="/" className="flex items-center gap-3">
        <CircuitBLogo className="h-9 w-9" />
        <span className="text-sm font-bold tracking-wider uppercase">B Automations Group</span>
      </Link>

      <h1 className="mt-6 text-2xl font-bold">Deploy Your Client Workspace</h1>
      <p className="mt-1 text-sm text-[#F8FAFC]/65">
        Create your portal credentials and complete secure Stripe subscription setup.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">
              Company Name
            </label>
            <input
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">
            Work Email *
          </label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">
            Portal Password (min 8 chars) *
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">
              Plan Tier
            </label>
            <select
              value={form.plan}
              onChange={(e) => setForm({ ...form, plan: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            >
              <option value="starter">Growth ($1,497/mo)</option>
              <option value="scale">Scale ($2,997/mo)</option>
              <option value="enterprise">Enterprise ($5,497/mo)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">
              Billing Cycle
            </label>
            <select
              value={form.billing}
              onChange={(e) => setForm({ ...form, billing: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            >
              <option value="monthly">Monthly</option>
              <option value="annual">Annual (15% Off)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">
              Promo Code
            </label>
            <input
              type="text"
              placeholder="Optional"
              value={form.promo}
              onChange={(e) => setForm({ ...form, promo: e.target.value.toUpperCase() })}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2.5 font-mono text-sm uppercase text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#3B82F6]/30 transition hover:bg-[#2563EB] disabled:opacity-50"
        >
          {loading ? "Preparing Stripe Checkout..." : "Continue to Secure Checkout"}
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="flex items-center justify-between pt-2 text-xs text-[#F8FAFC]/60">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#00E5FF]" /> Encrypted via Stripe
          </span>
          <Link href="/login" className="text-[#00E5FF] hover:underline">
            Already have an account? Sign in
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1120] px-6 py-12 text-[#F8FAFC]">
      <Suspense fallback={<div className="text-slate-400">Loading signup...</div>}>
        <SignupForm />
      </Suspense>
    </div>
  );
}
