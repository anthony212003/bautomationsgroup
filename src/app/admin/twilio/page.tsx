"use client";

import { useEffect, useState } from "react";
import { PhoneCall, Plus, Trash2 } from "lucide-react";

interface VoiceAgent {
  id: number;
  title: string;
  data: { phoneNumber?: string; voicePrompt?: string; n8nWebhook?: string };
}

export default function TwilioAiVoicePage() {
  const [agents, setAgents] = useState<VoiceAgent[]>([]);
  const [form, setForm] = useState({
    title: "Inbound AI Receptionist",
    phoneNumber: "+15317772799",
    n8nWebhook: "https://b-n8n.us",
    voicePrompt: "You are the AI receptionist for B Automations Group. Qualify the caller and offer to book an audit.",
  });

  async function load() {
    const res = await fetch("/api/admin/modules?module=twilio");
    if (res.ok) setAgents(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function addAgent(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "twilio",
        title: form.title,
        status: "ONLINE",
        data: {
          phoneNumber: form.phoneNumber,
          n8nWebhook: form.n8nWebhook,
          voicePrompt: form.voicePrompt,
        },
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
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// TELEPHONY & VOICE AI</span>
        <h1 className="mt-1 text-2xl font-bold">Twilio & AI Voice Management</h1>
      </div>

      <form onSubmit={addAgent} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Agent Name"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          />
          <input
            type="text"
            required
            placeholder="Twilio Number"
            value={form.phoneNumber}
            onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono text-xs"
          />
          <input
            type="url"
            placeholder="n8n Voice Webhook"
            value={form.n8nWebhook}
            onChange={(e) => setForm({ ...form, n8nWebhook: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono text-xs"
          />
        </div>

        <textarea
          rows={3}
          placeholder="System Voice Persona Prompt"
          value={form.voicePrompt}
          onChange={(e) => setForm({ ...form, voicePrompt: e.target.value })}
          className="w-full rounded-lg border border-white/15 bg-[#0B1120] p-3 text-xs"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Deploy Voice / SMS Line
        </button>
      </form>

      <div className="space-y-3">
        {agents.map((a) => (
          <div key={a.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#131C31] p-4 text-xs">
            <div className="flex items-start gap-3">
              <PhoneCall className="mt-0.5 h-4 w-4 shrink-0 text-[#00E5FF]" />
              <div>
                <p className="font-semibold">
                  {a.title} <span className="ml-2 font-mono text-[#00E5FF]">{a.data.phoneNumber}</span>
                </p>
                <p className="mt-1 text-[#F8FAFC]/65">{a.data.voicePrompt}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => remove(a.id)}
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
