"use client";

import { useEffect, useState } from "react";
import { Mic, Plus, Trash2, Sparkles } from "lucide-react";

interface VoiceProviderRow {
  id: number;
  title: string;
  status: string;
  data: {
    provider?: string;
    voiceId?: string;
    model?: string;
    assignedClient?: string;
    endpointUrl?: string;
  };
}

export default function AiVoiceSystemsPage() {
  const [voices, setVoices] = useState<VoiceProviderRow[]>([]);
  const [form, setForm] = useState({
    agentName: "",
    provider: "ElevenLabs",
    voiceId: "21m00Tcm4TlvDq8ikWAM",
    model: "eleven_turbo_v2_5",
    assignedClient: "ALL",
    endpointUrl: "https://elevenlabs.io",
  });

  async function loadVoices() {
    const res = await fetch("/api/admin/modules?module=ai_voice");
    if (res.ok) setVoices(await res.json());
  }

  useEffect(() => { loadVoices(); }, []);

  async function addVoice(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "ai_voice",
        title: form.agentName,
        status: "ACTIVE",
        data: form,
      }),
    });
    if (res.ok) {
      setForm({ ...form, agentName: "" });
      loadVoices();
    }
  }

  async function removeVoice(id: number) {
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    loadVoices();
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// NEURAL SPEECH & RECEPTIONISTS</span>
        <h1 className="mt-1 text-2xl font-bold">AI Voice Systems</h1>
      </div>

      <form onSubmit={addVoice} className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 md:grid-cols-6 text-xs">
        <input type="text" required placeholder="Voice Agent Name" value={form.agentName} onChange={(e) => setForm({ ...form, agentName: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <input type="text" required placeholder="Provider (e.g. ElevenLabs, Vapi, Retell)" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-semibold text-[#00E5FF]" />
        <input type="text" required placeholder="Voice ID" value={form.voiceId} onChange={(e) => setForm({ ...form, voiceId: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono" />
        <input type="text" placeholder="Model (e.g. eleven_turbo_v2_5)" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono" />
        <input type="text" placeholder="Assigned Client Email / ALL" value={form.assignedClient} onChange={(e) => setForm({ ...form, assignedClient: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white hover:bg-[#2563EB]">
          <Plus className="h-4 w-4" /> Add Voice
        </button>
      </form>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {voices.map((v) => (
          <div key={v.id} className="rounded-2xl border border-white/10 bg-[#131C31] p-5 text-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#00E5FF]">
                <Sparkles className="h-3.5 w-3.5" /> {v.data?.provider || "ElevenLabs"}
              </span>
              <button type="button" onClick={() => removeVoice(v.id)} className="text-rose-400 hover:text-rose-300">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Mic className="h-4 w-4 text-[#9333EA]" /> {v.title}
            </h3>
            <p className="font-mono text-[11px] text-[#F8FAFC]/65">Voice ID: {v.data?.voiceId}</p>
            <p className="font-mono text-[11px] text-[#F8FAFC]/65">Model: {v.data?.model}</p>
            <p className="text-[11px] text-emerald-400">Assigned: {v.data?.assignedClient || "ALL"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
