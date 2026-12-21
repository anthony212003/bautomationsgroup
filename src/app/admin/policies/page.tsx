"use client";

import { useEffect, useState } from "react";
import { Scale, Save } from "lucide-react";

interface PolicyRow {
  id: number;
  title: string;
  status: string;
  data: { slug?: string; content?: string };
}

const DEFAULT_POLICIES = [
  { slug: "privacy-policy", title: "Privacy Policy" },
  { slug: "terms-of-service", title: "Terms of Service" },
  { slug: "acceptable-use", title: "Acceptable Use Policy" },
  { slug: "refund-policy", title: "Refund & Cancellation Policy" },
];

export default function LegalPoliciesPage() {
  const [policies, setPolicies] = useState<PolicyRow[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("privacy-policy");
  const [title, setTitle] = useState("Privacy Policy");
  const [content, setContent] = useState("");
  const [notice, setNotice] = useState("");

  async function loadPolicies() {
    const res = await fetch("/api/admin/modules?module=legal_policies");
    if (res.ok) {
      const rows: PolicyRow[] = await res.json();
      setPolicies(rows);
      const found = rows.find((r) => r.data?.slug === selectedSlug);
      if (found) {
        setTitle(found.title);
        setContent(found.data?.content || "");
      }
    }
  }

  useEffect(() => { loadPolicies(); }, []);

  function switchPolicy(slug: string, defaultTitle: string) {
    setSelectedSlug(slug);
    const found = policies.find((r) => r.data?.slug === slug);
    setTitle(found?.title || defaultTitle);
    setContent(found?.data?.content || "");
    setNotice("");
  }

  async function savePolicy(e: React.FormEvent) {
    e.preventDefault();
    const existing = policies.find((r) => r.data?.slug === selectedSlug);
    const res = await fetch("/api/admin/modules", {
      method: existing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: existing?.id,
        module: "legal_policies",
        title,
        status: "PUBLISHED",
        data: { slug: selectedSlug, content },
      }),
    });
    if (res.ok) {
      setNotice(`${title} saved & published.`);
      loadPolicies();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// COMPLIANCE & GOVERNANCE</span>
        <h1 className="mt-1 text-2xl font-bold">Legal Policies</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {DEFAULT_POLICIES.map((p) => (
          <button
            key={p.slug}
            type="button"
            onClick={() => switchPolicy(p.slug, p.title)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              selectedSlug === p.slug ? "bg-[#00E5FF] text-[#0B1120]" : "border border-white/15 bg-[#131C31] text-white"
            }`}
          >
            {p.title}
          </button>
        ))}
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      <form onSubmit={savePolicy} className="space-y-4 rounded-2xl border border-white/10 bg-[#131C31] p-6 text-xs">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Scale className="h-4 w-4 text-[#00E5FF]" /> Policy Document Editor
        </div>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm font-semibold text-white"
        />
        <textarea
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Enter full legal policy text..."
          className="min-h-[45vh] w-full rounded-xl border border-white/15 bg-[#0B1120] p-4 font-mono text-xs leading-relaxed text-[#F8FAFC]"
        />
        <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 font-semibold text-white hover:bg-[#2563EB]">
          <Save className="h-4 w-4" /> Save & Publish Policy
        </button>
      </form>
    </div>
  );
}
