"use client";

import { useEffect, useState } from "react";
import { ClipboardList, Plus, Trash2 } from "lucide-react";

interface FormDef {
  id: number;
  title: string;
  data: { webhookUrl?: string; fields?: string };
}

export default function FormsManagementPage() {
  const [forms, setForms] = useState<FormDef[]>([]);
  const [form, setForm] = useState({
    title: "AI Agent Onboarding Intake",
    webhookUrl: "https://b-n8n.us",
    fields: "Company Name, Website URL, CRM Platform, Primary Goal",
  });

  async function load() {
    const res = await fetch("/api/admin/modules?module=forms");
    if (res.ok) setForms(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function saveForm(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "forms",
        title: form.title,
        status: "ACTIVE",
        data: { webhookUrl: form.webhookUrl, fields: form.fields },
      }),
    });
    load();
  }

  async function remove(id: number) {
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// INTAKE & WEBHOOKS</span>
        <h1 className="mt-1 text-2xl font-bold">Forms Management</h1>
      </div>

      <form onSubmit={saveForm} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Form Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          />
          <input
            type="url"
            placeholder="n8n Target Webhook URL"
            value={form.webhookUrl}
            onChange={(e) => setForm({ ...form, webhookUrl: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono text-xs"
          />
        </div>
        <input
          type="text"
          placeholder="Comma-separated fields"
          value={form.fields}
          onChange={(e) => setForm({ ...form, fields: e.target.value })}
          className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Save Form Blueprint
        </button>
      </form>

      <div className="space-y-3">
        {forms.map((f) => (
          <div key={f.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#131C31] p-4 text-xs">
            <div className="flex items-center gap-3">
              <ClipboardList className="h-4 w-4 text-[#00E5FF]" />
              <div>
                <p className="font-semibold">{f.title}</p>
                <p className="text-[#F8FAFC]/60">Fields: {f.data.fields}</p>
                <p className="font-mono text-[11px] text-[#00E5FF]">{f.data.webhookUrl}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => remove(f.id)}
              className="rounded border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
