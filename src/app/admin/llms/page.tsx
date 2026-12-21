"use client";

import { useEffect, useState } from "react";
import { Cpu, Plus, Trash2 } from "lucide-react";

interface LlmRow {
  id: number;
  title: string;
  status: string;
  data: {
    provider?: string;
    modelId?: string;
    baseUrl?: string;
    assignedClient?: string;
  };
}

export default function LlmsManagementPage() {
  const [models, setModels] = useState<LlmRow[]>([]);
  const [form, setForm] = useState({
    label: "",
    provider: "OpenAI",
    modelId: "gpt-4o",
    baseUrl: "https://openai.com",
    assignedClient: "ALL",
  });

  async function loadModels() {
    const res = await fetch("/api/admin/modules?module=llm_providers");
    if (res.ok) setModels(await res.json());
  }

  useEffect(() => { loadModels(); }, []);

  async function addModel(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "llm_providers",
        title: form.label,
        status: "ACTIVE",
        data: form,
      }),
    });
    if (res.ok) {
      setForm({ ...form, label: "" });
      loadModels();
    }
  }

  async function removeModel(id: number) {
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    loadModels();
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// FOUNDATION MODELS & ROUTING</span>
        <h1 className="mt-1 text-2xl font-bold">LLMs Management</h1>
      </div>

      <form onSubmit={addModel} className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 md:grid-cols-6 text-xs">
        <input type="text" required placeholder="Routing Label (e.g. Primary Agent)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <select value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2">
          <option value="OpenAI">OpenAI</option>
          <option value="Anthropic">Anthropic Claude</option>
          <option value="Google Gemini">Google Gemini</option>
          <option value="Self-Hosted Ollama">Self-Hosted Ollama</option>
          <option value="Groq">Groq LPU</option>
          <option value="OpenRouter">OpenRouter</option>
        </select>
        <input type="text" required placeholder="Model ID (e.g. gpt-4o / llama3.3)" value={form.modelId} onChange={(e) => setForm({ ...form, modelId: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono" />
        <input type="text" placeholder="Endpoint URL" value={form.baseUrl} onChange={(e) => setForm({ ...form, baseUrl: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono" />
        <input type="text" placeholder="Client Email / ALL" value={form.assignedClient} onChange={(e) => setForm({ ...form, assignedClient: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white hover:bg-[#2563EB]">
          <Plus className="h-4 w-4" /> Register LLM
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-[#0B1120] font-mono uppercase text-[#F8FAFC]/60">
            <tr>
              <th className="px-4 py-3">Routing Name</th>
              <th className="px-4 py-3">Provider</th>
              <th className="px-4 py-3">Model ID</th>
              <th className="px-4 py-3">Endpoint</th>
              <th className="px-4 py-3">Scope</th>
              <th className="px-4 py-3 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {models.map((m) => (
              <tr key={m.id}>
                <td className="px-4 py-3 font-semibold text-white flex items-center gap-2">
                  <Cpu className="h-3.5 w-3.5 text-[#00E5FF]" /> {m.title}
                </td>
                <td className="px-4 py-3 font-mono text-[#00E5FF]">{m.data?.provider}</td>
                <td className="px-4 py-3 font-mono">{m.data?.modelId}</td>
                <td className="px-4 py-3 font-mono text-[#F8FAFC]/60">{m.data?.baseUrl}</td>
                <td className="px-4 py-3">{m.data?.assignedClient || "ALL"}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => removeModel(m.id)} className="text-rose-400 hover:text-rose-300">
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
