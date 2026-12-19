"use client";

import { useEffect, useState } from "react";

interface WalletUser {
  wallet_balance: number;
  preferred_payment: string;
  email: string;
}

const PRESET_AMOUNTS = [25, 50, 100, 250];

export default function WalletPage() {
  const [user, setUser] = useState<WalletUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedAmount, setSelectedAmount] = useState<number>(50);
  const [processing, setProcessing] = useState(false);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success")) {
      setBanner({ type: "ok", text: "Payment received! Your wallet credits have been added." });
    } else if (params.get("canceled")) {
      setBanner({ type: "err", text: "Top-up checkout was canceled." });
    }

    fetch("/api/user/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .finally(() => setLoading(false));
  }, []);
  async function handleTopUp() {
    setProcessing(true);
    setBanner(null);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: selectedAmount }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Failed to start Stripe checkout");
      }
      window.location.href = data.url;
    } catch (err: unknown) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Checkout failed" });
      setProcessing(false);
    }
  }

  async function handleManagePaymentMethods() {
    setProcessing(true);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) throw new Error(data.error || "Unable to open portal");
      window.location.href = data.url;
    } catch (err: unknown) {
      setBanner({ type: "err", text: err instanceof Error ? err.message : "Portal error" });
      setProcessing(false);
    }
  }

  if (loading) return <div className="p-8 text-slate-400">Loading wallet...</div>;
  if (!user) return <div className="p-8 text-red-400">Unable to load wallet details.</div>;
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 text-slate-100">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Wallet & Billing</h1>
        <p className="text-sm text-slate-400">
          Add prepaid credits for Twilio SMS, AI Voice minutes, and manage saved payment methods.
        </p>
      </div>

      {banner && (
        <div
          className={`p-4 rounded-lg border text-sm ${
            banner.type === "ok"
              ? "bg-cyan-950/50 border-cyan-500/40 text-cyan-200"
              : "bg-red-950/50 border-red-500/40 text-red-200"
          }`}
        >
          {banner.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#0B1426] border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs uppercase tracking-wider text-cyan-400 font-semibold">
              Available Usage Balance
            </span>
            <div className="text-4xl font-bold text-white mt-2">
              ${Number(user.wallet_balance || 0).toFixed(2)}
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Used automatically for outbound SMS, AI voice calls, and metered automation tasks.
            </p>
          </div>
        </div>

        <div className="bg-[#0B1426] border border-slate-800 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <span className="text-xs uppercase tracking-wider text-purple-400 font-semibold">
              Saved Payment Methods & Invoices
            </span>
            <p className="text-sm text-slate-300 mt-2">
              Default Method:{" "}
              <span className="text-white font-medium">
                {user.preferred_payment || "Managed via Stripe"}
              </span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Update credit cards, ACH details, or download past PDF receipts in Stripe.
            </p>
          </div>
          <button
            onClick={handleManagePaymentMethods}
            disabled={processing}
            className="mt-4 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-medium text-white disabled:opacity-50"
          >
            Manage Cards & Invoices ↗
          </button>
        </div>
      </div>

      <div className="bg-[#0B1426] border border-slate-800 rounded-xl p-6 space-y-5">
        <h2 className="text-lg font-semibold text-white">Add Prepaid Credits</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PRESET_AMOUNTS.map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => setSelectedAmount(amt)}
              className={`py-3 rounded-lg border text-sm font-semibold transition ${
                selectedAmount === amt
                  ? "bg-blue-600/20 border-blue-500 text-white"
                  : "bg-[#050B14] border-slate-700 text-slate-300 hover:border-slate-500"
              }`}
            >
              ${amt}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">Custom ($):</span>
            <input
              type="number"
              min={10}
              max={5000}
              value={selectedAmount}
              onChange={(e) => setSelectedAmount(Number(e.target.value))}
              className="w-32 bg-[#050B14] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <button
            onClick={handleTopUp}
            disabled={processing}
            className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm font-medium text-white disabled:opacity-50"
          >
            {processing ? "Redirecting to Stripe..." : `Add $${selectedAmount} to Wallet`}
          </button>
        </div>
      </div>
    </div>
  );
}
