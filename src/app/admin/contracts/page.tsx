"use client";

import { useEffect, useState } from "react";
import { FileSignature, ExternalLink, Send, Save } from "lucide-react";

interface ContractItem {
  id: number;
  title: string;
  status: string;
  payload: string;
  created_at: string;
}

const DEFAULT_MSA = `MASTER SERVICES & AUTOMATION INFRASTRUCTURE AGREEMENT

This Master Services Agreement ("Agreement") is entered into between B Automations Group LLC ("Provider") and Client ("Customer").

1. SCOPE OF SERVICES
Provider will architect, deploy, and maintain self-hosted workflow automation, AI voice/LLM pipelines, and CRM integrations as specified in the active subscription tier.

2. DATA OWNERSHIP & SELF-HOSTED SOVEREIGNTY
All custom workflows, n8n JSON blueprints, and customer database schemas remain the sole property of Customer upon full payment of active invoices.

3. FEES & BILLING CYCLE
Customer agrees to the selected monthly or annual subscription rate billed via Stripe, plus metered usage top-ups for Twilio / AI Voice tokens.

4. CONFIDENTIALITY & SECURITY
Both parties agree to protect confidential API keys, customer records, and proprietary business logic.

Authorized Signature: ___________________________    Date: _______________`;

export default function BDocCreatePage() {
  const [title, setTitle] = useState("Master Services Agreement — ");
  const [clientEmail, setClientEmail] = useState("");
  const [content, setContent] = useState(DEFAULT_MSA);
  const [contracts, setContracts] = useState<ContractItem[]>([]);
  const [notice, setNotice] = useState("");

  async function loadContracts() {
    const res = await fetch("/api/admin/modules?module=contracts");
    if (res.ok) setContracts(await res.json());
  }

  useEffect(() => { loadContracts(); }, []);

  async function saveContract(status: "DRAFT" | "SENT_TO_BDOCSIGN") {
    setNotice("");
    const res = await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "contracts",
        title,
        status,
        payload: JSON.stringify({ clientEmail, content }),
      }),
    });
    if (res.ok) {
      setNotice(
        status === "SENT_TO_BDOCSIGN"
          ? "Contract saved & queued for B-DocSign signature!"
          : "Contract draft saved."
      );
      loadContracts();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs uppercase text-[#00E5FF]">// CONTRACT ENGINE</span>
          <h1 className="mt-1 text-2xl font-bold">B-DocCreate</h1>
        </div>

        <a
          href="https://bautomationsgroup.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-[#9333EA] bg-[#9333EA]/20 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#9333EA]/30"
        >
          <FileSignature className="h-4 w-4 text-[#00E5FF]" />
          Open B-DocSign
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#131C31] p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#F8FAFC]/75">Contract Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#F8FAFC]/75">Client Signer Email</label>
            <input
              type="email"
              placeholder="client@company.com"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm text-white focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#F8FAFC]/75">
            Contract Body & Terms Editor
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="min-h-[50vh] w-full rounded-xl border border-white/15 bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => saveContract("DRAFT")}
            className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#0B1120] px-4 py-2.5 text-xs font-semibold text-white hover:border-[#00E5FF]"
          >
            <Save className="h-4 w-4 text-[#00E5FF]" /> Save Draft
          </button>
          <button
            type="button"
            onClick={() => saveContract("SENT_TO_BDOCSIGN")}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
          >
            <Send className="h-4 w-4" /> Queue for B-DocSign
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#131C31] p-5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#F8FAFC]/70">Saved Contracts</h2>
        <div className="mt-3 divide-y divide-white/10 text-xs">
          {contracts.length === 0 ? (
            <p className="py-4 text-[#F8FAFC]/50">No contracts created yet.</p>
          ) : (
            contracts.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3">
                <span className="font-semibold text-white">{c.title}</span>
                <span className="rounded bg-[#0B1120] px-2.5 py-1 font-mono text-[11px] text-[#00E5FF]">{c.status}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
