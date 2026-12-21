"use client";

import { useEffect, useState } from "react";
import { CreditCard, ShieldCheck, Wallet, Save } from "lucide-react";

interface GatewayConfig {
  id?: number;
  stripeEnabled: boolean;
  paypalEnabled: boolean;
  applePayEnabled: boolean;
  googlePayEnabled: boolean;
  samsungPayEnabled: boolean;
  paypalClientId: string;
  merchantDisplayName: string;
}

interface ClientWallet {
  id: number;
  name: string;
  email: string;
  company: string;
  wallet_balance: number;
  preferred_payment?: string;
}

export default function PaymentAndWalletPage() {
  const [config, setConfig] = useState<GatewayConfig>({
    stripeEnabled: true,
    paypalEnabled: true,
    applePayEnabled: true,
    googlePayEnabled: true,
    samsungPayEnabled: true,
    paypalClientId: "",
    merchantDisplayName: "B Automations Group",
  });
  const [clients, setClients] = useState<ClientWallet[]>([]);
  const [notice, setNotice] = useState("");

  async function loadData() {
    const [mRes, uRes] = await Promise.all([
      fetch("/api/admin/modules?module=payment_gateways"),
      fetch("/api/admin/users"),
    ]);
    if (mRes.ok) {
      const rows = await mRes.json();
      if (rows[0]?.data) setConfig({ id: rows[0].id, ...rows[0].data });
    }
    if (uRes.ok) {
      const all = await uRes.json();
      setClients(all.filter((u: { role: string }) => u.role === "CLIENT"));
    }
  }

  useEffect(() => { loadData(); }, []);

  async function saveGateways(e: React.FormEvent) {
    e.preventDefault();
    const method = config.id ? "PATCH" : "POST";
    const res = await fetch("/api/admin/modules", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: config.id,
        module: "payment_gateways",
        title: "Payment Processors",
        status: "ACTIVE",
        data: config,
      }),
    });
    if (res.ok) {
      setNotice("Payment processors (Stripe, PayPal, Apple Pay, Google Pay, Samsung Pay) saved.");
      loadData();
    }
  }

  const processors = [
    { key: "stripeEnabled", label: "Stripe Cards & Link", note: "Primary card & subscription engine" },
    { key: "paypalEnabled", label: "PayPal Checkout", note: "Express PayPal & Venmo wallets" },
    { key: "applePayEnabled", label: "Apple Pay", note: "Instant Safari / iOS biometric pay" },
    { key: "googlePayEnabled", label: "Google Pay", note: "Chrome & Android one-tap checkout" },
    { key: "samsungPayEnabled", label: "Samsung Pay", note: "Samsung Wallet express checkout" },
  ] as const;

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// TREASURY & CHECKOUT</span>
        <h1 className="mt-1 text-2xl font-bold">Payment & Wallet</h1>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      <form onSubmit={saveGateways} className="space-y-5 rounded-2xl border border-white/10 bg-[#131C31] p-6">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <CreditCard className="h-4 w-4 text-[#00E5FF]" /> Enabled Checkout Processors
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5 text-xs">
          {processors.map((p) => (
            <label
              key={p.key}
              className={`cursor-pointer rounded-xl border p-3.5 transition ${
                config[p.key] ? "border-[#00E5FF] bg-[#00E5FF]/10" : "border-white/10 bg-[#0B1120]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">{p.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(config[p.key])}
                  onChange={(e) => setConfig({ ...config, [p.key]: e.target.checked })}
                />
              </div>
              <p className="mt-1.5 text-[11px] text-[#F8FAFC]/60">{p.note}</p>
            </label>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 text-xs">
          <div>
            <label className="mb-1 block text-[#F8FAFC]/70">Merchant Display Name (Apple / Google / Samsung Pay)</label>
            <input
              type="text"
              value={config.merchantDisplayName}
              onChange={(e) => setConfig({ ...config, merchantDisplayName: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2"
            />
          </div>
          <div>
            <label className="mb-1 block text-[#F8FAFC]/70">PayPal Live Client ID</label>
            <input
              type="text"
              placeholder="Optional override (defaults to .env PAYPAL_CLIENT_ID)"
              value={config.paypalClientId}
              onChange={(e) => setConfig({ ...config, paypalClientId: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <Save className="h-4 w-4" /> Save Payment Processors
        </button>
      </form>

      <div className="rounded-2xl border border-white/10 bg-[#131C31] p-5">
        <div className="flex items-center justify-between pb-3">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Wallet className="h-4 w-4 text-[#00E5FF]" /> Client Wallet Balances
          </h2>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Synced with Twilio Usage
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0B1120] font-mono uppercase text-[#F8FAFC]/60">
              <tr>
                <th className="px-4 py-2.5">Client</th>
                <th className="px-4 py-2.5">Company</th>
                <th className="px-4 py-2.5">Default Method</th>
                <th className="px-4 py-2.5 text-right">Available Wallet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {clients.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2.5 font-medium text-white">{c.name} ({c.email})</td>
                  <td className="px-4 py-2.5">{c.company || "—"}</td>
                  <td className="px-4 py-2.5 uppercase font-mono text-[#00E5FF]">{c.preferred_payment || "stripe"}</td>
                  <td className="px-4 py-2.5 text-right font-mono font-bold text-emerald-400">
                    ${Number(c.wallet_balance || 0).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
