"use client";

import { useEffect, useState } from "react";
import { CreditCard, Save } from "lucide-react";

const GATEWAYS = ["Stripe & Google Wallet", "PayPal Commerce", "Square Payments"];

export default function PaymentSystemsPage() {
  const [configs, setConfigs] = useState<Record<string, { enabled: boolean; publicKey: string }>>({
    "Stripe & Google Wallet": { enabled: true, publicKey: "" },
    "PayPal Commerce": { enabled: true, publicKey: "" },
    "Square Payments": { enabled: false, publicKey: "" },
  });
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/admin/modules?module=payments")
      .then((r) => r.json())
      .then((rows: { title: string; status: string; data: { publicKey?: string } }[]) => {
        if (rows.length > 0) {
          setConfigs((prev) => {
            const next = { ...prev };
            rows.forEach((r) => {
              next[r.title] = { enabled: r.status === "ENABLED", publicKey: r.data.publicKey || "" };
            });
            return next;
          });
        }
      });
  }, []);

  async function saveGateway(name: string) {
    const item = configs[name];
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "payments",
        title: name,
        status: item.enabled ? "ENABLED" : "DISABLED",
        data: { publicKey: item.publicKey },
      }),
    });
    setNotice(`Saved ${name} gateway configuration.`);
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// BILLING GATEWAYS</span>
        <h1 className="mt-1 text-2xl font-bold">Payment System Management</h1>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {GATEWAYS.map((gw) => {
          const item = configs[gw];
          return (
            <div key={gw} className="space-y-4 rounded-2xl border border-white/10 bg-[#131C31] p-5">
              <div className="flex items-center gap-2 text-sm font-bold">
                <CreditCard className="h-4 w-4 text-[#00E5FF]" />
                <span>{gw}</span>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#F8FAFC]/80">
                <input
                  type="checkbox"
                  checked={item.enabled}
                  onChange={(e) =>
                    setConfigs({ ...configs, [gw]: { ...item, enabled: e.target.checked } })
                  }
                />
                Enable at Checkout & Wallet
              </label>

              <input
                type="text"
                placeholder="Client / Publishable Key"
                value={item.publicKey}
                onChange={(e) =>
                  setConfigs({ ...configs, [gw]: { ...item, publicKey: e.target.value } })
                }
                className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono text-xs"
              />

              <button
                type="button"
                onClick={() => saveGateway(gw)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
              >
                <Save className="h-3.5 w-3.5" /> Save Gateway
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
