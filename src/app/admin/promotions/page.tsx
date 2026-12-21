"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Copy, Check } from "lucide-react";

interface PlanItem {
  id: number; name?: string; Name?: string; slug: string;
  tagline: string; monthly_price: number; features: string; Active: boolean;
}
interface PromoItem {
  id: number; code: string; discount_percent: number; applicable_tier: string; active: boolean;
}

export default function PlansAndPromotionsPage() {
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  const [newPlan, setNewPlan] = useState({ name: "", slug: "", tagline: "", monthly_price: "1497", features: "" });
  const [editingPlan, setEditingPlan] = useState<PlanItem | null>(null);
  const [newPromo, setNewPromo] = useState({ code: "", discount_percent: "20", applicable_tier: "ALL" });

  async function loadAll() {
    const [plRes, prRes] = await Promise.all([fetch("/api/admin/plans"), fetch("/api/admin/promotions")]);
    if (plRes.ok) setPlans(await plRes.json());
    if (prRes.ok) setPromos(await prRes.json());
  }

  useEffect(() => { loadAll(); }, []);

  async function createPlan(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/plans", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newPlan),
    });
    if (res.ok) {
      setNewPlan({ name: "", slug: "", tagline: "", monthly_price: "1497", features: "" });
      setNotice("Billing plan created & synced with Stripe.");
      loadAll();
    }
  }

  async function saveEditedPlan(e: React.FormEvent) {
    e.preventDefault();
    if (!editingPlan) return;
    const res = await fetch("/api/admin/plans", {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(editingPlan),
    });
    if (res.ok) {
      setEditingPlan(null);
      setNotice("Plan updated & synced with Stripe.");
      loadAll();
    }
  }

  async function deletePlan(id: number) {
    if (!confirm("Delete this billing plan?")) return;
    await fetch(`/api/admin/plans?id=${id}`, { method: "DELETE" });
    loadAll();
  }

  async function createPromo(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/promotions", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newPromo),
    });
    if (res.ok) {
      setNewPromo({ code: "", discount_percent: "20", applicable_tier: "ALL" });
      setNotice("Promotion created.");
      loadAll();
    }
  }

  async function togglePromo(p: PromoItem) {
    await fetch("/api/admin/promotions", {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: p.id, active: !p.active }),
    });
    loadAll();
  }

  async function deletePromo(id: number) {
    if (!confirm("Delete this promo code?")) return;
    await fetch(`/api/admin/promotions?id=${id}`, { method: "DELETE" });
    loadAll();
  }

  function copyCode(id: number, code: string) {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  }
  return (
    <div className="space-y-10">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// BILLING & OFFERS</span>
        <h1 className="mt-1 text-2xl font-bold">Plans & Promotions</h1>
      </div>

      {notice && <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">{notice}</div>}

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#00E5FF]">1. Subscription Plans</h2>
        <form onSubmit={createPlan} className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 md:grid-cols-5 text-xs">
          <input type="text" required placeholder="Plan Name (e.g. Scale)" value={newPlan.name} onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="text" required placeholder="Slug (e.g. scale)" value={newPlan.slug} onChange={(e) => setNewPlan({ ...newPlan, slug: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono" />
          <input type="number" required placeholder="Monthly Price ($)" value={newPlan.monthly_price} onChange={(e) => setNewPlan({ ...newPlan, monthly_price: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="text" placeholder="Tagline" value={newPlan.tagline} onChange={(e) => setNewPlan({ ...newPlan, tagline: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white hover:bg-[#2563EB]">
            <Plus className="h-4 w-4" /> Add Plan
          </button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0B1120] font-mono uppercase text-[#F8FAFC]/60">
              <tr>
                <th className="px-4 py-3">Plan Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Monthly Price</th>
                <th className="px-4 py-3">Tagline</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {plans.map((pl) => (
                <tr key={pl.id}>
                  <td className="px-4 py-3 font-semibold text-white">{pl.name || pl.Name}</td>
                  <td className="px-4 py-3 font-mono text-[#00E5FF]">{pl.slug}</td>
                  <td className="px-4 py-3 font-mono">${Number(pl.monthly_price).toLocaleString()}/mo</td>
                  <td className="px-4 py-3 text-[#F8FAFC]/70">{pl.tagline || "—"}</td>
                  <td className="px-4 py-3">{pl.Active ? "ACTIVE" : "INACTIVE"}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button type="button" onClick={() => setEditingPlan({ ...pl, name: pl.name || pl.Name || "" })} className="inline-flex items-center gap-1 rounded border border-white/15 bg-[#0B1120] px-2.5 py-1 hover:border-[#00E5FF]">
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                    <button type="button" onClick={() => deletePlan(pl.id)} className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-400">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#9333EA]">2. Promotional Codes</h2>
        <form onSubmit={createPromo} className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 md:grid-cols-4 text-xs">
          <input type="text" required placeholder="Promo Code (e.g. LAUNCH20)" value={newPromo.code} onChange={(e) => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono uppercase" />
          <input type="number" required min={1} max={100} placeholder="Discount %" value={newPromo.discount_percent} onChange={(e) => setNewPromo({ ...newPromo, discount_percent: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="text" placeholder="Tier (ALL or starter/scale)" value={newPromo.applicable_tier} onChange={(e) => setNewPromo({ ...newPromo, applicable_tier: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#9333EA] px-4 py-2 font-semibold text-white hover:bg-[#7E22CE]">
            <Plus className="h-4 w-4" /> Create Code
          </button>
        </form>

        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0B1120] font-mono uppercase text-[#F8FAFC]/60">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Applicable Tier</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {promos.map((pr) => (
                <tr key={pr.id}>
                  <td className="px-4 py-3 font-mono font-bold text-[#00E5FF]">
                    <div className="inline-flex items-center gap-2">
                      <span>{pr.code}</span>
                      <button type="button" onClick={() => copyCode(pr.id, pr.code)} title="Copy Code" className="rounded border border-white/15 bg-[#0B1120] p-1 text-[#F8FAFC]/70 hover:text-[#00E5FF]">
                        {copiedId === pr.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">{pr.discount_percent}% OFF</td>
                  <td className="px-4 py-3">{pr.applicable_tier}</td>
                  <td className="px-4 py-3">{pr.active ? "ACTIVE" : "PAUSED"}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button type="button" onClick={() => togglePromo(pr)} className="rounded border border-white/15 bg-[#0B1120] px-2.5 py-1 hover:border-[#00E5FF]">
                      {pr.active ? "Pause" : "Activate"}
                    </button>
                    <button type="button" onClick={() => deletePromo(pr.id)} className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-400">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {editingPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={saveEditedPlan} className="w-full max-w-lg space-y-3 rounded-2xl border border-white/15 bg-[#131C31] p-6 text-xs">
            <h3 className="text-lg font-bold">Customize Plan Fields</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#F8FAFC]/70 mb-1">Plan Name (Syncs to Stripe)</label>
                <input type="text" required value={editingPlan.name || ""} onChange={(e) => setEditingPlan({ ...editingPlan, name: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
              </div>
              <div>
                <label className="block text-[#F8FAFC]/70 mb-1">Monthly Price ($)</label>
                <input type="number" required value={editingPlan.monthly_price} onChange={(e) => setEditingPlan({ ...editingPlan, monthly_price: Number(e.target.value) })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
              </div>
            </div>
            <div>
              <label className="block text-[#F8FAFC]/70 mb-1">Tagline</label>
              <input type="text" value={editingPlan.tagline || ""} onChange={(e) => setEditingPlan({ ...editingPlan, tagline: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            </div>
            <div>
              <label className="block text-[#F8FAFC]/70 mb-1">Features (One per line)</label>
              <textarea rows={5} value={editingPlan.features || ""} onChange={(e) => setEditingPlan({ ...editingPlan, features: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingPlan(null)} className="rounded-lg border border-white/15 px-4 py-2">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white">Save & Sync Stripe</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
