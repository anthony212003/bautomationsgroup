"use client";

import { useEffect, useState } from "react";
import { Share2, Plus, Trash2 } from "lucide-react";

interface SocialPost {
  id: number;
  title: string;
  data: { platform?: string; scheduledDate?: string; caption?: string };
}

export default function SocialMediaPage() {
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [form, setForm] = useState({
    platform: "LinkedIn & X",
    scheduledDate: "",
    caption: "Eliminate manual bottlenecks with custom AI agents and self-hosted n8n workflows. Intelligent Workflows. Effortless Scale. #AI #Automation",
  });

  async function load() {
    const res = await fetch("/api/admin/modules?module=social");
    if (res.ok) setPosts(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function schedulePost(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "social",
        title: form.platform,
        status: "SCHEDULED",
        data: form,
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
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// CONTENT SCHEDULER</span>
        <h1 className="mt-1 text-2xl font-bold">Social Media Management</h1>
      </div>

      <form onSubmit={schedulePost} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={form.platform}
            onChange={(e) => setForm({ ...form, platform: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          >
            <option>LinkedIn & X</option>
            <option>Instagram & Facebook</option>
            <option>YouTube Community</option>
          </select>
          <input
            type="date"
            required
            value={form.scheduledDate}
            onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
          />
        </div>

        <textarea
          rows={3}
          required
          value={form.caption}
          onChange={(e) => setForm({ ...form, caption: e.target.value })}
          className="w-full rounded-lg border border-white/15 bg-[#0B1120] p-3 text-xs"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" /> Schedule Post via n8n
        </button>
      </form>

      <div className="space-y-3">
        {posts.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-xl border border-white/10 bg-[#131C31] p-4 text-xs">
            <div className="flex items-start gap-3">
              <Share2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00E5FF]" />
              <div>
                <p className="font-semibold">
                  {p.title} <span className="ml-2 font-mono text-[#00E5FF]">{p.data.scheduledDate}</span>
                </p>
                <p className="mt-1 text-[#F8FAFC]/70">{p.data.caption}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => remove(p.id)}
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
