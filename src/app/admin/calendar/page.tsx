"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Plus, Trash2, ExternalLink } from "lucide-react";

interface BookingItem {
  id: number;
  title: string;
  status: string;
  data: { date?: string; time?: string; guestName?: string; guestEmail?: string };
}

export default function AdminCalendarPage() {
  const [items, setItems] = useState<BookingItem[]>([]);
  const [slot, setSlot] = useState({ title: "30-Min Automation Audit", date: "", time: "10:00 AM CST" });

  async function load() {
    const res = await fetch("/api/admin/modules?module=calendar");
    if (res.ok) setItems(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        module: "calendar",
        title: slot.title,
        status: "OPEN_SLOT",
        data: { date: slot.date, time: slot.time },
      }),
    });
    setSlot({ ...slot, date: "" });
    load();
  }

  async function remove(id: number) {
    await fetch(`/api/admin/modules?id=${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs uppercase text-[#00E5FF]">// SCHEDULING ENGINE</span>
          <h1 className="mt-1 text-2xl font-bold">Calendar Management</h1>
        </div>
        <Link
          href="/book"
          target="_blank"
          className="inline-flex items-center gap-2 rounded-lg border border-[#00E5FF]/40 bg-[#0B1120] px-4 py-2 text-xs font-semibold text-[#00E5FF]"
        >
          Public Booking Page (/book)
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>

      <form
        onSubmit={addSlot}
        className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 sm:grid-cols-4"
      >
        <input
          type="text"
          required
          value={slot.title}
          onChange={(e) => setSlot({ ...slot, title: e.target.value })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <input
          type="date"
          required
          value={slot.date}
          onChange={(e) => setSlot({ ...slot, date: e.target.value })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <input
          type="text"
          required
          value={slot.time}
          onChange={(e) => setSlot({ ...slot, time: e.target.value })}
          className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <Plus className="h-3.5 w-3.5" />
          Publish Slot
        </button>
      </form>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-[#131C31] p-4 text-xs"
          >
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-[#00E5FF]" />
              <div>
                <p className="font-semibold">
                  {item.title} — {item.data.date} at {item.data.time}
                </p>
                <p className="text-[#F8FAFC]/60">
                  {item.status === "BOOKED"
                    ? `Booked by ${item.data.guestName} (${item.data.guestEmail})`
                    : "Available for public booking"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded px-2 py-0.5 font-mono text-[10px] ${
                  item.status === "BOOKED"
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "bg-[#00E5FF]/15 text-[#00E5FF]"
                }`}
              >
                {item.status}
              </span>
              <button
                type="button"
                onClick={() => remove(item.id)}
                className="rounded border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
