"use client";

import { useEffect, useState } from "react";
import MultiDayCalendar, { CalendarEventItem } from "@/components/MultiDayCalendar";
import { Plus, Pencil, Trash2, CalendarCheck } from "lucide-react";

interface SlotItem {
  id: number;
  title: string;
  status: string;
  data: { date?: string; time?: string; guestName?: string; guestEmail?: string; notes?: string };
}

export default function BCalBookingPage() {
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [newSlot, setNewSlot] = useState({ title: "Automation Discovery Call", date: "", time: "10:00 AM" });
  const [editingSlot, setEditingSlot] = useState<SlotItem | null>(null);
  const [bookingSlot, setBookingSlot] = useState<SlotItem | null>(null);
  const [guest, setGuest] = useState({ name: "", email: "", notes: "" });
  const [notice, setNotice] = useState("");

  async function loadSlots() {
    const res = await fetch("/api/bookings");
    if (res.ok) setSlots(await res.json());
  }

  useEffect(() => { loadSlots(); }, []);

  async function createSlot(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_slot", ...newSlot }),
    });
    if (res.ok) {
      setNotice("Available slot added.");
      loadSlots();
    }
  }

  async function saveEditSlot(e: React.FormEvent) {
    e.preventDefault();
    if (!editingSlot) return;
    await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editingSlot),
    });
    setEditingSlot(null);
    setNotice("Slot updated.");
    loadSlots();
  }

  async function deleteSlot(id: number) {
    if (!confirm("Delete this calendar slot?")) return;
    await fetch(`/api/bookings?id=${id}`, { method: "DELETE" });
    loadSlots();
  }

  async function confirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!bookingSlot) return;
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slotId: bookingSlot.id,
        title: bookingSlot.title,
        date: bookingSlot.data.date,
        time: bookingSlot.data.time,
        guestName: guest.name,
        guestEmail: guest.email,
        notes: guest.notes,
      }),
    });
    if (res.ok) {
      setBookingSlot(null);
      setGuest({ name: "", email: "", notes: "" });
      setNotice("Booking confirmed! Slot marked booked, lead added to CRM, and email reminder sent.");
      loadSlots();
    }
  }

  const calendarEvents: CalendarEventItem[] = slots.map((s) => ({
    id: s.id,
    title: s.title,
    date: s.data?.date || "",
    time: s.data?.time || "",
    status: s.status === "OPEN_SLOT" ? "AVAILABLE" : "BOOKED",
    subtitle: s.data?.guestName || (s.status === "OPEN_SLOT" ? "Open Slot" : "Booked"),
  }));
  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// SCHEDULING & REMINDERS</span>
        <h1 className="mt-1 text-2xl font-bold">B-CalBooking</h1>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      <form onSubmit={createSlot} className="grid gap-3 rounded-2xl border border-white/10 bg-[#131C31] p-5 md:grid-cols-4 text-xs">
        <input type="text" required placeholder="Session Title" value={newSlot.title} onChange={(e) => setNewSlot({ ...newSlot, title: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <input type="date" required value={newSlot.date} onChange={(e) => setNewSlot({ ...newSlot, date: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <input type="text" required placeholder="Time (e.g. 10:00 AM)" value={newSlot.time} onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
        <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white hover:bg-[#2563EB]">
          <Plus className="h-4 w-4" /> Add Available Slot
        </button>
      </form>

      <MultiDayCalendar
        events={calendarEvents}
        onSelectEvent={(ev) => {
          const found = slots.find((s) => s.id === ev.id);
          if (found && found.status === "OPEN_SLOT") setBookingSlot(found);
        }}
      />

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-[#0B1120] font-mono uppercase text-[#F8FAFC]/60">
            <tr>
              <th className="px-4 py-3">Session</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {slots.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-semibold text-white">{s.title}</td>
                <td className="px-4 py-3 font-mono">{s.data?.date || "—"}</td>
                <td className="px-4 py-3 font-mono">{s.data?.time || "—"}</td>
                <td className="px-4 py-3">
                  <span className={`rounded px-2 py-0.5 font-mono text-[11px] ${s.status === "OPEN_SLOT" ? "bg-emerald-500/15 text-emerald-300" : "bg-amber-500/15 text-amber-300"}`}>
                    {s.status === "OPEN_SLOT" ? "AVAILABLE" : "BOOKED"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-1.5">
                  {s.status === "OPEN_SLOT" && (
                    <button type="button" onClick={() => setBookingSlot(s)} title="Book Slot" className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 p-2 text-emerald-300 hover:bg-emerald-500/20">
                      <CalendarCheck className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button type="button" onClick={() => setEditingSlot(s)} title="Edit Slot" className="rounded-lg border border-white/15 bg-[#0B1120] p-2 text-[#00E5FF] hover:border-[#00E5FF]">
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => deleteSlot(s.id)} title="Delete Slot" className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={saveEditSlot} className="w-full max-w-md space-y-3 rounded-2xl border border-white/15 bg-[#131C31] p-6 text-xs">
            <h3 className="text-lg font-bold">Edit Calendar Slot</h3>
            <input type="text" required value={editingSlot.title} onChange={(e) => setEditingSlot({ ...editingSlot, title: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            <div className="grid grid-cols-2 gap-3">
              <input type="date" required value={editingSlot.data?.date || ""} onChange={(e) => setEditingSlot({ ...editingSlot, data: { ...editingSlot.data, date: e.target.value } })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
              <input type="text" required value={editingSlot.data?.time || ""} onChange={(e) => setEditingSlot({ ...editingSlot, data: { ...editingSlot.data, time: e.target.value } })} className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingSlot(null)} className="rounded-lg border border-white/15 px-4 py-2">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white">Save</button>
            </div>
          </form>
        </div>
      )}

      {bookingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={confirmBooking} className="w-full max-w-md space-y-3 rounded-2xl border border-[#00E5FF]/30 bg-[#131C31] p-6 text-xs">
            <h3 className="text-lg font-bold text-[#00E5FF]">Schedule Booking</h3>
            <p className="text-[#F8FAFC]/70">{bookingSlot.title} — {bookingSlot.data?.date} @ {bookingSlot.data?.time}</p>
            <input type="text" required placeholder="Attendee Name" value={guest.name} onChange={(e) => setGuest({ ...guest, name: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            <input type="email" required placeholder="Attendee Email (Receives Reminder)" value={guest.email} onChange={(e) => setGuest({ ...guest, email: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            <textarea rows={3} placeholder="Meeting Notes" value={guest.notes} onChange={(e) => setGuest({ ...guest, notes: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setBookingSlot(null)} className="rounded-lg border border-white/15 px-4 py-2">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#00E5FF] px-4 py-2 font-bold text-[#0B1120]">Confirm & Sync CRM</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
