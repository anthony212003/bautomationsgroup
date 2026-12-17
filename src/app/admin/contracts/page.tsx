"use client";

import { useEffect, useState } from "react";
import { FileText, ExternalLink, Plus, Trash2, Copy } from "lucide-react";

interface ContractItem {
  id: number;
  title: string;
  status: string;
  created_at: string;
  data: { clientName?: string; clientEmail?: string; value?: string; body?: string };
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState<ContractItem[]>([]);
  const [form, setForm] = useState({
    title: "Master AI & Automation Services Agreement",
    clientName: "",
    clientEmail: "",
    value: "$1,297/mo",
    body: "1. SCOPE OF SERVICES\nB Automations Group will engineer and deploy custom AI agents and n8n enterprise workflows.\n\n2. TERM & BILLING\nServices renew monthly unless cancelled 14 days prior to renewal.\n\n3. CONFIDENTIALITY\nBoth parties agree to maintain strict confidentiality over proprietary workflows and credentials.",
  });

  async function load() {
    const res = await fetch("/api/admin/modules?module=contracts");
    if (res.ok) setContracts(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function createContract(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "contracts",
        title: form.title,
        status: "Ready for B-DocSign",
        data: {
          clientName: form.clientName,
          clientEmail: form.clientEmail,
          value: form.value,
          body: form.body,
        },
      }),
    });
    setForm((f) => ({ ...f, clientName: "", clientEmail: "" }));
    load();
  }

  async function remove(id: number) {
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="max-w-5xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs uppercase text-[#00E5FF]">// AGREEMENTS & E-SIGN</span>
          <h1 className="mt-1 text-2xl font-bold">Contract Creation</h1>
        </div>
        <a
          href="https://bautomationsgroup.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-[#9333EA] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#7E22CE]"
        >
          Open B-DocSign (CT 104)
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <form
        onSubmit={createContract}
        className="space-y-4 rounded-2xl border border-white/10 bg-[#131C31] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Agreement Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="sm:col-span-2 rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Client Name"
            value={form.clientName}
            onChange={(e) => setForm({ ...form, clientName: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Contract Value"
            value={form.value}
            onChange={(e) => setForm({ ...form, value: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          />
        </div>

        <textarea
          rows={6}
          required
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          className="w-full rounded-lg border border-white/15 bg-[#0B1120] p-3 font-mono text-xs leading-relaxed"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <Plus className="h-4 w-4" />
          Generate & Save Contract
        </button>
      </form>

      <div className="space-y-3">
        {contracts.map((c) => (
          <div
            key={c.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#131C31] p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#00E5FF]" />
                <span className="font-semibold text-sm">{c.title}</span>
                <span className="rounded bg-[#9333EA]/20 px-2 py-0.5 font-mono text-[10px] text-[#00E5FF]">
                  {c.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#F8FAFC]/65">
                Client: {c.data.clientName} • Value: {c.data.value} • Created {c.created_at}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigator.clipboard.writeText(c.data.body || "")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B1120] px-3 py-1.5 text-xs hover:border-[#00E5FF]"
              >
                <Copy className="h-3.5 w-3.5 text-[#00E5FF]" />
                Copy Text
              </button>
              <button
                type="button"
                onClick={() => remove(c.id)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
