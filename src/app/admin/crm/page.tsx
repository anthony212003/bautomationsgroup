"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Trash2, Building2, Mail, DollarSign } from "lucide-react";

interface DealLead {
  id: number;
  name: string;
  email: string;
  company: string;
  source: string;
  status: string;
  deal_value?: number | string;
  notes?: string;
}

const STAGES = [
  { id: "New Lead", color: "border-t-[#00E5FF]" },
  { id: "Audit Booked", color: "border-t-[#3B82F6]" },
  { id: "Proposal Sent", color: "border-t-[#9333EA]" },
  { id: "Closed Won", color: "border-t-emerald-400" },
  { id: "Closed Lost", color: "border-t-rose-500" },
];

export default function HubSpotKanbanCrmPage() {
  const [leads, setLeads] = useState<DealLead[]>([]);
  const [search, setSearch] = useState("");
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newLead, setNewLead] = useState({
    name: "", email: "", company: "", source: "Outbound", status: "New Lead", deal_value: "2997",
  });

  async function loadLeads() {
    const res = await fetch("/api/admin/crm");
    if (res.ok) setLeads(await res.json());
  }

  useEffect(() => { loadLeads(); }, []);

  async function moveStage(id: number, newStatus: string) {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status: newStatus } : l)));
    await fetch("/api/admin/crm", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: newStatus }),
    });
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/crm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newLead),
    });
    if (res.ok) {
      setShowAdd(false);
      setNewLead({ name: "", email: "", company: "", source: "Outbound", status: "New Lead", deal_value: "2997" });
      loadLeads();
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Remove this deal from CRM?")) return;
    await fetch(`/api/admin/crm?id=${id}`, { method: "DELETE" });
    loadLeads();
  }

  const filtered = leads.filter((l) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return [l.name, l.email, l.company, l.source, l.status].some((v) => String(v || "").toLowerCase().includes(q));
  });
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs uppercase text-[#00E5FF]">// DEAL PIPELINE</span>
          <h1 className="mt-1 text-2xl font-bold">CRM Pipeline</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#00E5FF]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter deals..."
              className="rounded-xl border border-white/15 bg-[#131C31] py-2 pl-9 pr-3 text-xs text-white focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowAdd(!showAdd)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
          >
            <Plus className="h-4 w-4" /> New Deal
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleCreate} className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-4 md:grid-cols-6 text-xs">
          <input type="text" required placeholder="Contact Name" value={newLead.name} onChange={(e) => setNewLead({ ...newLead, name: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="email" required placeholder="Email" value={newLead.email} onChange={(e) => setNewLead({ ...newLead, email: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="text" placeholder="Company" value={newLead.company} onChange={(e) => setNewLead({ ...newLead, company: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <input type="number" placeholder="Deal Value ($)" value={newLead.deal_value} onChange={(e) => setNewLead({ ...newLead, deal_value: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
          <select value={newLead.status} onChange={(e) => setNewLead({ ...newLead, status: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2">
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.id}</option>)}
          </select>
          <button type="submit" className="rounded-lg bg-[#00E5FF] px-4 py-2 font-bold text-[#0B1120]">Add Deal</button>
        </form>
      )}

      <div className="grid gap-4 lg:grid-cols-5">
        {STAGES.map((stage) => {
          const cards = filtered.filter((l) => (l.status || "New Lead") === stage.id);
          const stageTotal = cards.reduce((sum, c) => sum + Number(c.deal_value || 0), 0);
          return (
            <div
              key={stage.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => { if (draggedId !== null) moveStage(draggedId, stage.id); setDraggedId(null); }}
              className={`min-h-[62vh] rounded-2xl border border-white/10 border-t-4 ${stage.color} bg-[#131C31]/70 p-3 flex flex-col`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-white">{stage.id}</h2>
                  <p className="font-mono text-[11px] text-[#00E5FF]">${stageTotal.toLocaleString()}</p>
                </div>
                <span className="rounded-full bg-[#0B1120] px-2.5 py-0.5 font-mono text-xs text-[#F8FAFC]/70">
                  {cards.length}
                </span>
              </div>

              <div className="mt-3 space-y-2.5 flex-1">
                {cards.map((card) => (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={() => setDraggedId(card.id)}
                    className="cursor-grab rounded-xl border border-white/10 bg-[#0B1120] p-3 text-xs shadow transition hover:border-[#00E5FF]/50 active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-white">{card.name || "Unnamed Lead"}</p>
                      <button type="button" onClick={() => handleDelete(card.id)} className="text-[#F8FAFC]/40 hover:text-rose-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    {card.company && (
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-[#F8FAFC]/65">
                        <Building2 className="h-3 w-3 text-[#00E5FF]" /> {card.company}
                      </p>
                    )}
                    <p className="mt-1 flex items-center gap-1.5 truncate text-[11px] text-[#F8FAFC]/60">
                      <Mail className="h-3 w-3 text-[#00E5FF]" /> {card.email}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                      <span className="inline-flex items-center font-mono text-[11px] font-semibold text-emerald-400">
                        <DollarSign className="h-3 w-3" />{Number(card.deal_value || 0).toLocaleString()}
                      </span>
                      <select
                        value={card.status || "New Lead"}
                        onChange={(e) => moveStage(card.id, e.target.value)}
                        className="rounded border border-white/10 bg-[#131C31] px-1.5 py-0.5 text-[10px] text-[#F8FAFC]/80"
                      >
                        {STAGES.map((s) => <option key={s.id} value={s.id}>{s.id}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
