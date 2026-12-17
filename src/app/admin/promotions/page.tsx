"use client";

import { useEffect, useState } from "react";
import { Tag, Plus, Trash2 } from "lucide-react";

interface Promo {
  id: number;
  code: string;
  discount_percent: number;
  applicable_tier: string;
  active: boolean;
}

export default function PromotionsManagementPage() {
  const [promos, setPromos] = useState<Promo[]>([]);
  const [form, setForm] = useState({
    code: "",
    discount_percent: 20,
    applicable_tier: "ALL",
  });

  async function loadPromos() {
    const res = await fetch("/api/admin/promotions");
    if (res.ok) setPromos(await res.json());
  }

  useEffect(() => {
    loadPromos();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/promotions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ code: "", discount_percent: 20, applicable_tier: "ALL" });
    loadPromos();
  }

  async function toggleActive(id: number, active: boolean) {
    await fetch("/api/admin/promotions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, active: !active }),
    });
    loadPromos();
  }

  async function deletePromo(id: number) {
    await fetch(`/api/admin/promotions?id=${id}`, { method: "DELETE" });
    loadPromos();
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// PRICING DISCOUNTS</span>
        <h1 className="mt-1 text-2xl font-bold">Promotions Management</h1>
      </div>

      {/* Create Promo Form */}
      <form
        onSubmit={handleCreate}
        className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 sm:grid-cols-4"
      >
        <input
          type="text"
          required
          placeholder="CODE (e.g. SCALE25)"
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono text-xs uppercase"
        />
        <input
          type="number"
          min={1}
          max={100}
          required
          placeholder="Discount %"
          value={form.discount_percent}
          onChange={(e) => setForm({ ...form, discount_percent: Number(e.target.value) })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <select
          value={form.applicable_tier}
          onChange={(e) => setForm({ ...form, applicable_tier: e.target.value })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        >
          <option value="ALL">All Tiers</option>
          <option value="core">Core Automation Only</option>
          <option value="growth">Growth Engine Only</option>
          <option value="enterprise">Enterprise Scale Only</option>
        </select>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <Plus className="h-3.5 w-3.5" />
          Create Promo
        </button>
      </form>

      {/* Active & Past Promos */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-[#0B1120]/60 font-mono uppercase text-[#F8FAFC]/60">
            <tr>
              <th className="px-4 py-3.5">Code</th>
              <th className="px-4 py-3.5">Discount</th>
              <th className="px-4 py-3.5">Target Tier</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Delete</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {promos.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3.5 font-mono font-bold text-[#00E5FF]">
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5" />
                    {p.code}
                  </span>
                </td>
                <td className="px-4 py-3.5">{p.discount_percent}% Off</td>
                <td className="px-4 py-3.5 uppercase">{p.applicable_tier}</td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleActive(p.id, p.active)}
                    className={`rounded-full px-3 py-1 font-mono text-[11px] ${
                      p.active
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-white/10 text-[#F8FAFC]/50"
                    }`}
                  >
                    {p.active ? "ACTIVE" : "PAUSED"}
                  </button>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => deletePromo(p.id)}
                    className="rounded border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
