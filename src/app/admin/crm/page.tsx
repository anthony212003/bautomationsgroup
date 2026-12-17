"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  interest: string;
  message: string;
  status: string;
}

const STAGES = [
  "New Inquiry",
  "Audit Scheduled",
  "Proposal Sent",
  "Closed Won",
  "Closed Lost",
];

export default function CrmManagementPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [newLead, setNewLead] = useState({ name: "", email: "", company: "", interest: "Custom AI Agents" });

  async function loadLeads() {
    const res = await fetch("/api/admin/crm");
    if (res.ok) setLeads(await res.json());
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function addLead(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/crm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newLead),
    });
    setNewLead({ name: "", email: "", company: "", interest: "Custom AI Agents" });
    loadLeads();
  }

  async function updateStage(id: number, status: string) {
    await fetch("/api/admin/crm", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    loadLeads();
  }

  async function removeLead(id: number) {
    if (!confirm("Delete this CRM record?")) return;
    await fetch(`/api/admin/crm?id=${id}`, { method: "DELETE" });
    loadLeads();
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// PIPELINE & LEADS</span>
        <h1 className="mt-1 text-2xl font-bold">Customer Relationship Management</h1>
      </div>

      {/* Quick Add Lead */}
      <form
        onSubmit={addLead}
        className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 sm:grid-cols-5"
      >
        <input
          type="text"
          required
          placeholder="Contact Name"
          value={newLead.name}
          onChange={(e) => setNewLead({ ...newLead, name: e.target.value })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <input
          type="email"
          required
          placeholder="Email"
          value={newLead.email}
          onChange={(e) => setNewLead({ ...newLead, email: e.target.value })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <input
          type="text"
          placeholder="Company"
          value={newLead.company}
          onChange={(e) => setNewLead({ ...newLead, company: e.target.value })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <input
          type="text"
          placeholder="Interest"
          value={newLead.interest}
          onChange={(e) => setNewLead({ ...newLead, interest: e.target.value })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Lead
        </button>
      </form>

      {/* Pipeline Table */}
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-[#0B1120]/60 font-mono uppercase text-[#F8FAFC]/60">
            <tr>
              <th className="px-4 py-3.5">Lead</th>
              <th className="px-4 py-3.5">Interest & Notes</th>
              <th className="px-4 py-3.5">Pipeline Stage</th>
              <th className="px-4 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {leads.map((lead) => (
              <tr key={lead.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3.5">
                  <div className="font-semibold">{lead.name}</div>
                  <div className="text-[#F8FAFC]/60">{lead.email}</div>
                  {lead.company && <div className="text-[#00E5FF]">{lead.company}</div>}
                </td>
                <td className="px-4 py-3.5 max-w-md">
                  <span className="rounded bg-[#3B82F6]/15 px-2 py-0.5 text-[11px] text-[#3B82F6]">
                    {lead.interest}
                  </span>
                  {lead.message && (
                    <p className="mt-1.5 text-[#F8FAFC]/70 line-clamp-2">{lead.message}</p>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <select
                    value={lead.status || "New Inquiry"}
                    onChange={(e) => updateStage(lead.id, e.target.value)}
                    className="rounded border border-white/15 bg-[#0B1120] px-2.5 py-1.5 text-xs"
                  >
                    {STAGES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => removeLead(lead.id)}
                    className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
