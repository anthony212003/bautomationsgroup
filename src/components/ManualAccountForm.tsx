"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ManualAccountForm({ defaultRole }: { defaultRole: "ADMIN" | "CLIENT" }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "", email: "", password: "", company: "",
    role: defaultRole, plan_slug: "starter", billing_cycle: "monthly",
    account_status: "ACTIVE", wallet_balance: 0, active_promo: "", parent_account_email: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      router.push(defaultRole === "ADMIN" ? "/admin/accounts/admin" : "/admin/accounts/clients");
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error || "Unable to create user.");
      setSaving(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// MANUAL PROVISIONING</span>
        <h1 className="mt-1 text-2xl font-bold">Add {defaultRole === "ADMIN" ? "Admin" : "Client"} Manually</h1>
      </div>
      {error && <p className="rounded-lg bg-rose-500/10 p-3 text-xs text-rose-400">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-white/10 bg-[#131C31] p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#F8FAFC]/75">Full Name *</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#F8FAFC]/75">Email *</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-sm" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#F8FAFC]/75">Temporary Password *</label>
            <input type="password" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#F8FAFC]/75">Company</label>
            <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-sm" />
          </div>
        </div>
        {defaultRole === "CLIENT" && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs text-[#F8FAFC]/75">Assigned Plan</label>
              <select value={form.plan_slug} onChange={(e) => setForm({ ...form, plan_slug: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-sm">
                <option value="starter">Growth Automation</option>
                <option value="scale">Scale Infrastructure</option>
                <option value="enterprise">Enterprise Dedicated</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#F8FAFC]/75">Active Promo Code</label>
              <input type="text" value={form.active_promo} onChange={(e) => setForm({ ...form, active_promo: e.target.value.toUpperCase() })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono text-sm uppercase" />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[#F8FAFC]/75">Initial Wallet ($)</label>
              <input type="number" value={form.wallet_balance} onChange={(e) => setForm({ ...form, wallet_balance: Number(e.target.value) })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-sm" />
            </div>
          </div>
        )}
        <button type="submit" disabled={saving} className="rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]">
          {saving ? "Creating..." : `Create ${defaultRole === "ADMIN" ? "Admin" : "Client"} Account`}
        </button>
      </form>
    </div>
  );
}
