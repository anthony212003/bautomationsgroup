"use client";

import { useState } from "react";
import { LegalDoc } from "@/lib/legal";
import { Save } from "lucide-react";

export function AdminLegalEditor({ docs }: { docs: Record<string, LegalDoc> }) {
  const [active, setActive] = useState<"terms" | "privacy" | "cookies">("terms");
  const [state, setState] = useState(docs);
  const [notice, setNotice] = useState("");

  async function saveDoc() {
    const current = state[active];
    const res = await fetch("/api/admin/legal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(current),
    });
    if (res.ok) setNotice(`Published ${current.title} successfully.`);
  }

  return (
    <div className="max-w-4xl space-y-5 rounded-2xl border border-white/10 bg-[#131C31] p-6">
      <div className="flex gap-2">
        {(["terms", "privacy", "cookies"] as const).map((slug) => (
          <button
            key={slug}
            type="button"
            onClick={() => { setActive(slug); setNotice(""); }}
            className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize ${
              active === slug ? "bg-[#3B82F6] text-white" : "bg-[#0B1120] text-[#F8FAFC]/70"
            }`}
          >
            {slug}
          </button>
        ))}
      </div>

      {notice && (
        <p className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2 text-xs text-[#00E5FF]">
          {notice}
        </p>
      )}

      <textarea
        rows={12}
        value={state[active]?.content || ""}
        onChange={(e) =>
          setState({
            ...state,
            [active]: { ...state[active], content: e.target.value },
          })
        }
        className="w-full rounded-xl border border-white/15 bg-[#0B1120] p-4 font-mono text-xs leading-relaxed"
      />

      <button
        type="button"
        onClick={saveDoc}
        className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
      >
        <Save className="h-4 w-4" /> Save & Publish Policy
      </button>
    </div>
  );
}
