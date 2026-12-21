"use client";

import { useEffect, useState } from "react";
import { PhoneCall, Play, DollarSign, Plus } from "lucide-react";

interface TwilioRow {
  id: number;
  title: string;
  status: string;
  data: {
    company?: string;
    subaccountSid?: string;
    phoneNumber?: string;
    twilioBalance?: number;
    lastAuthNote?: string;
  };
}

export default function AdminTwilioPage() {
  const [accounts, setAccounts] = useState<TwilioRow[]>([]);
  const [demoTo, setDemoTo] = useState("+15550109999");
  const [demoType, setDemoType] = useState("SMS");
  const [demoResult, setDemoResult] = useState("");
  const [newAcct, setNewAcct] = useState({ email: "", company: "", phoneNumber: "+1", initialBalance: "25" });
  const [notice, setNotice] = useState("");

  async function loadTwilio() {
    const res = await fetch("/api/admin/modules?module=twilio_accounts");
    if (res.ok) setAccounts(await res.json());
  }

  useEffect(() => { loadTwilio(); }, []);

  async function runDemo(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/twilio/topup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "demo_test", to: demoTo, demoType }),
    });
    const data = await res.json();
    if (data.ok) setDemoResult(`${data.message} — SID: ${data.sid}`);
  }

  async function addOrCreditClient(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/twilio/topup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: newAcct.email,
        company: newAcct.company,
        amount: Number(newAcct.initialBalance),
        authorizationNote: `Twilio Console Adjustment (${newAcct.phoneNumber})`,
      }),
    });
    if (res.ok) {
      setNewAcct({ email: "", company: "", phoneNumber: "+1", initialBalance: "25" });
      setNotice("Client Twilio subaccount & balance updated.");
      loadTwilio();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// TELEPHONY & MESSAGING</span>
        <h1 className="mt-1 text-2xl font-bold">Twilio Operations & Demo</h1>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      {/* Interactive Twilio Demo Sandbox */}
      <form onSubmit={runDemo} className="space-y-3 rounded-2xl border border-[#00E5FF]/30 bg-[#131C31] p-5 text-xs">
        <div className="flex items-center gap-2 font-bold text-[#00E5FF]">
          <PhoneCall className="h-4 w-4" /> Interactive Twilio Live Demo
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <select value={demoType} onChange={(e) => setDemoType(e.target.value)} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2">
            <option value="SMS">Outbound SMS Dispatch Demo</option>
            <option value="VOICE_CALL">AI Voice Bridge Call Demo</option>
            <option value="WEBHOOK_PING">Inbound Webhook Health Test</option>
          </select>
          <input
            type="text"
            required
            placeholder="Destination Phone (+1...)"
            value={demoTo}
            onChange={(e) => setDemoTo(e.target.value)}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono"
          />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#00E5FF] px-4 py-2 font-bold text-[#0B1120]">
            <Play className="h-3.5 w-3.5" /> Run Live Demo
          </button>
        </div>
        {demoResult && <p className="font-mono text-emerald-400">{demoResult}</p>}
      </form>

      {/* Adjust / Provision Client Twilio Account */}
      <form onSubmit={addOrCreditClient} className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 md:grid-cols-5 text-xs">
        <input type="email" required placeholder="Client Email" value={newAcct.email} onChange={(e) => setNewAcct({ ...newAcct, email: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <input type="text" placeholder="Company" value={newAcct.company} onChange={(e) => setNewAcct({ ...newAcct, company: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <input type="text" placeholder="Assigned Number" value={newAcct.phoneNumber} onChange={(e) => setNewAcct({ ...newAcct, phoneNumber: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono" />
        <input type="number" step="0.01" required placeholder="Credit Amount ($)" value={newAcct.initialBalance} onChange={(e) => setNewAcct({ ...newAcct, initialBalance: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white">
          <Plus className="h-4 w-4" /> Credit Twilio Balance
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-[#0B1120] font-mono uppercase text-[#F8FAFC]/60">
            <tr>
              <th className="px-4 py-3">Client Email</th>
              <th className="px-4 py-3">Subaccount SID</th>
              <th className="px-4 py-3">Number</th>
              <th className="px-4 py-3">Twilio Balance</th>
              <th className="px-4 py-3">Last Wallet Sync Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {accounts.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-semibold text-white">{a.title}</td>
                <td className="px-4 py-3 font-mono text-[#00E5FF]">{a.data?.subaccountSid || "AC_SYNCED"}</td>
                <td className="px-4 py-3 font-mono">{a.data?.phoneNumber || "+1 (888) 555-0194"}</td>
                <td className="px-4 py-3 font-mono font-bold text-emerald-400">
                  <DollarSign className="inline h-3.5 w-3.5" />{Number(a.data?.twilioBalance || 0).toFixed(2)}
                </td>
                <td className="px-4 py-3 text-[#F8FAFC]/65">{a.data?.lastAuthNote || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
