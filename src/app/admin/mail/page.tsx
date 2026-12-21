"use client";

import { useEffect, useState } from "react";
import { Mail, Plus, Send, Trash2, Server } from "lucide-react";

interface MailAccount {
  id: number;
  title: string;
  status: string;
  data: {
    provider?: string;
    emailAddress?: string;
    host?: string;
    port?: string;
    username?: string;
  };
}

export default function BMailPage() {
  const [accounts, setAccounts] = useState<MailAccount[]>([]);
  const [conn, setConn] = useState({
    provider: "Gmail",
    label: "",
    emailAddress: "",
    host: "https://gmail.com",
    port: "587",
    username: "",
    appPassword: "",
  });
  const [compose, setCompose] = useState({ to: "", subject: "", body: "" });
  const [notice, setNotice] = useState("");

  async function loadAccounts() {
    const res = await fetch("/api/admin/modules?module=mail_accounts");
    if (res.ok) setAccounts(await res.json());
  }

  useEffect(() => { loadAccounts(); }, []);

  function selectProvider(p: string) {
    if (p === "Gmail") setConn({ ...conn, provider: p, host: "https://gmail.com", port: "587" });
    else if (p === "Outlook") setConn({ ...conn, provider: p, host: "https://office365.com", port: "587" });
    else setConn({ ...conn, provider: p, host: "https://yourdomain.com", port: "465" });
  }

  async function saveConnection(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "mail_accounts",
        title: `${conn.provider} — ${conn.emailAddress}`,
        status: "CONNECTED",
        data: {
          provider: conn.provider,
          emailAddress: conn.emailAddress,
          host: conn.host,
          port: conn.port,
          username: conn.username || conn.emailAddress,
        },
      }),
    });
    if (res.ok) {
      setNotice(`Connected ${conn.provider} mailbox (${conn.emailAddress}).`);
      setConn({ ...conn, label: "", emailAddress: "", username: "", appPassword: "" });
      loadAccounts();
    }
  }

  async function sendEmail(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "mail_sent",
        title: `${compose.subject} → ${compose.to}`,
        status: "DISPATCHED",
        data: compose,
      }),
    });
    if (res.ok) {
      setNotice(`Email queued & logged to ${compose.to}.`);
      setCompose({ to: "", subject: "", body: "" });
    }
  }

  async function removeAccount(id: number) {
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    loadAccounts();
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// UNIFIED INBOX & SMTP RELAY</span>
        <h1 className="mt-1 text-2xl font-bold">B-Mail</h1>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      {/* Connect Gmail, Outlook, or Self-Hosted Mail */}
      <form onSubmit={saveConnection} className="space-y-4 rounded-2xl border border-white/10 bg-[#131C31] p-6 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Server className="h-4 w-4 text-[#00E5FF]" /> Connect Mail Provider
          </h2>
          <div className="flex gap-2">
            {["Gmail", "Outlook", "Self-Hosted"].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => selectProvider(p)}
                className={`rounded-lg px-3 py-1.5 font-semibold transition ${
                  conn.provider === p ? "bg-[#00E5FF] text-[#0B1120]" : "border border-white/15 bg-[#0B1120] text-white"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-5">
          <input type="email" required placeholder="Mailbox Email Address" value={conn.emailAddress} onChange={(e) => setConn({ ...conn, emailAddress: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="text" required placeholder="SMTP Host" value={conn.host} onChange={(e) => setConn({ ...conn, host: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono" />
          <input type="text" required placeholder="Port (587/465)" value={conn.port} onChange={(e) => setConn({ ...conn, port: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono" />
          <input type="password" required placeholder="App Password / OAuth Token" value={conn.appPassword} onChange={(e) => setConn({ ...conn, appPassword: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white hover:bg-[#2563EB]">
            <Plus className="h-4 w-4" /> Connect Mailbox
          </button>
        </div>

        <div className="divide-y divide-white/10 pt-2">
          {accounts.map((a) => (
            <div key={a.id} className="flex items-center justify-between py-2.5">
              <div>
                <span className="font-semibold text-white">{a.title}</span>
                <span className="ml-3 font-mono text-[11px] text-[#F8FAFC]/55">
                  ({a.data?.host}:{a.data?.port})
                </span>
              </div>
              <button type="button" onClick={() => removeAccount(a.id)} className="text-rose-400 hover:text-rose-300">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </form>

      {/* Quick Outbound Dispatch */}
      <form onSubmit={sendEmail} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-6 text-xs">
        <h2 className="flex items-center gap-2 text-sm font-bold text-white">
          <Mail className="h-4 w-4 text-[#00E5FF]" /> Compose & Dispatch
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <input type="email" required placeholder="Recipient Email" value={compose.to} onChange={(e) => setCompose({ ...compose, to: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="text" required placeholder="Subject Line" value={compose.subject} onChange={(e) => setCompose({ ...compose, subject: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        </div>
        <textarea rows={5} required placeholder="Write message body..." value={compose.body} onChange={(e) => setCompose({ ...compose, body: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] p-3" />
        <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#00E5FF] px-5 py-2.5 font-bold text-[#0B1120]">
          <Send className="h-3.5 w-3.5" /> Send via Connected Mailbox
        </button>
      </form>
    </div>
  );
}
