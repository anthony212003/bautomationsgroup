"use client";

import { useEffect, useState } from "react";
import MultiDayCalendar, { CalendarEventItem } from "@/components/MultiDayCalendar";
import { KeyRound, UserCheck, Plus, Trash2, CalendarPlus } from "lucide-react";

interface ModuleItem {
  id: number;
  title: string;
  status: string;
  data: Record<string, string>;
}

export default function SocialChannelWorkspace({
  platformSlug,
  platformName,
  sdkDocsHint,
}: {
  platformSlug: string;
  platformName: string;
  sdkDocsHint: string;
}) {
  const [accounts, setAccounts] = useState<ModuleItem[]>([]);
  const [posts, setPosts] = useState<ModuleItem[]>([]);
  const [handle, setHandle] = useState("");
  const [sdkConfig, setSdkConfig] = useState({ appId: "", accessToken: "", webhookSecret: "" });
  const [postForm, setPostForm] = useState({ title: "", date: "", time: "09:00 AM", caption: "" });
  const [notice, setNotice] = useState("");

  const accountMod = `social_acct_${platformSlug}`;
  const sdkMod = `social_sdk_${platformSlug}`;
  const postMod = `social_post_${platformSlug}`;

  async function loadAll() {
    const [aRes, sRes, pRes] = await Promise.all([
      fetch(`/api/admin/modules?module=${accountMod}`),
      fetch(`/api/admin/modules?module=${sdkMod}`),
      fetch(`/api/admin/modules?module=${postMod}`),
    ]);
    if (aRes.ok) setAccounts(await aRes.json());
    if (sRes.ok) {
      const sRows = await sRes.json();
      if (sRows[0]?.data) setSdkConfig({ ...sdkConfig, ...sRows[0].data });
    }
    if (pRes.ok) setPosts(await pRes.json());
  }

  useEffect(() => { loadAll(); }, [platformSlug]);

  async function connectAccount(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: accountMod,
        title: handle,
        status: "CONNECTED",
        data: { handle, platform: platformName },
      }),
    });
    setHandle("");
    setNotice(`Connected ${platformName} account.`);
    loadAll();
  }

  async function saveSdk(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: sdkMod,
        title: `${platformName} API & SDK`,
        status: "ACTIVE",
        data: sdkConfig,
      }),
    });
    setNotice(`${platformName} API & SDK credentials saved.`);
  }

  async function schedulePost(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: postMod,
        title: postForm.title,
        status: "SCHEDULED",
        data: postForm,
      }),
    });
    setPostForm({ title: "", date: "", time: "09:00 AM", caption: "" });
    setNotice(`Scheduled post on ${platformName} calendar.`);
    loadAll();
  }

  async function removeRow(id: number) {
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    loadAll();
  }

  const calEvents: CalendarEventItem[] = posts.map((p) => ({
    id: p.id,
    title: p.title,
    date: p.data?.date || "",
    time: p.data?.time || "09:00 AM",
    status: "SCHEDULED",
    subtitle: platformName,
  }));

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// B-SOCIAL CHANNEL WORKSPACE</span>
        <h1 className="mt-1 text-2xl font-bold">{platformName} Management</h1>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      {/* 1. Account Connection & API/SDK Integration */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={connectAccount} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 text-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <UserCheck className="h-4 w-4 text-[#00E5FF]" /> Connected {platformName} Accounts
          </h2>
          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder={`@your_${platformSlug}_handle`}
              value={handle}
              onChange={(e) => setHandle(e.target.value)}
              className="flex-1 rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> Connect
            </button>
          </div>
          <div className="divide-y divide-white/10 pt-1">
            {accounts.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-2">
                <span className="font-mono text-emerald-400">{a.title}</span>
                <button type="button" onClick={() => removeRow(a.id)} className="text-rose-400">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </form>

        <form onSubmit={saveSdk} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 text-xs">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <KeyRound className="h-4 w-4 text-[#9333EA]" /> {platformName} API & SDK Integration
          </h2>
          <p className="text-[11px] text-[#F8FAFC]/60">{sdkDocsHint}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              placeholder="App ID / Client Key"
              value={sdkConfig.appId}
              onChange={(e) => setSdkConfig({ ...sdkConfig, appId: e.target.value })}
              className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono"
            />
            <input
              type="password"
              placeholder="OAuth Access Token"
              value={sdkConfig.accessToken}
              onChange={(e) => setSdkConfig({ ...sdkConfig, accessToken: e.target.value })}
              className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono"
            />
          </div>
          <button type="submit" className="rounded-lg bg-[#9333EA] px-4 py-2 font-semibold text-white">
            Save API & SDK Keys
          </button>
        </form>
      </div>

      {/* 2. Post Scheduler */}
      <form onSubmit={schedulePost} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 text-xs">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          <CalendarPlus className="h-4 w-4 text-[#00E5FF]" /> Schedule {platformName} Post
        </h2>
        <div className="grid gap-3 md:grid-cols-4">
          <input type="text" required placeholder="Campaign / Post Title" value={postForm.title} onChange={(e) => setPostForm({ ...postForm, title: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="date" required value={postForm.date} onChange={(e) => setPostForm({ ...postForm, date: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="text" required placeholder="Publish Time" value={postForm.time} onChange={(e) => setPostForm({ ...postForm, time: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <button type="submit" className="rounded-lg bg-[#00E5FF] px-4 py-2 font-bold text-[#0B1120]">
            Add to {platformName} Calendar
          </button>
        </div>
        <textarea rows={2} placeholder="Post copy, hashtags, or media URL..." value={postForm.caption} onChange={(e) => setPostForm({ ...postForm, caption: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] p-2.5" />
      </form>

      {/* 3. Interactive 3/7/14/30-Day Content Calendar */}
      <MultiDayCalendar events={calEvents} />
    </div>
  );
}
