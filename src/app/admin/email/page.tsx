"use client";

import { useEffect, useState } from "react";
import { Mail, Send, Trash2 } from "lucide-react";

interface EmailCampaign {
  id: number;
  title: string;
  created_at: string;
  data: { recipient?: string; body?: string };
}

export default function EmailSystemPage() {
  const [logs, setLogs] = useState<EmailCampaign[]>([]);
  const [form, setForm] = useState({ recipient: "", subject: "", body: "" });

  async function load() {
    const res = await fetch("/api/admin/modules?module=email");
    if (res.ok) setLogs(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function queueEmail(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "email",
        title: form.subject,
        status: "QUEUED_N8N",
        data: { recipient: form.recipient, body: form.body },
      }),
    });
    setForm({ recipient: "", subject: "", body: "" });
    load();
  }

  async function remove(id: number) {
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// OUTBOUND & AUTOMATED MAIL</span>
        <h1 className="mt-1 text-2xl font-bold">Email System Management</h1>
      </div>

      <form onSubmit={queueEmail} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="email"
            required
            placeholder="Recipient Email"
            value={form.recipient}
            onChange={(e) => setForm({ ...form, recipient: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Subject Line"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          />
        </div>

        <textarea
          rows={4}
          required
          placeholder="Message body (dispatched via n8n SMTP / API worker)..."
          value={form.body}
          onChange={(e) => setForm({ ...form, body: e.target.value })}
          className="w-full rounded-lg border border-white/15 bg-[#0B1120] p-3 text-xs"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white"
        >
          <Send className="h-3.5 w-3.5" /> Queue Email Dispatch
        </button>
      </form>

      <div className="space-y-3">
        {logs.map((item) => (
          <div key={item.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#131C31] p-4 text-xs">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-[#00E5FF]" />
              <div>
                <p className="font-semibold">{item.title}</p>
                <p className="text-[#F8FAFC]/60">
                  To: {item.data.recipient} • {item.created_at}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => remove(item.id)}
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
