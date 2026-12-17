"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { Calendar, CheckCircle2 } from "lucide-react";

interface Slot {
  id: number;
  title: string;
  status: string;
  data: { date?: string; time?: string };
}

export default function PublicBookingPage() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [guest, setGuest] = useState({ name: "", email: "", notes: "" });
  const [booked, setBooked] = useState(false);

  useEffect(() => {
    fetch("/api/admin/modules?module=calendar_public")
      .then((r) => r.json())
      .then((rows: Slot[]) => setSlots(rows.filter((s) => s.status === "OPEN_SLOT")));
  }, []);

  async function confirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    await fetch("/api/admin/modules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        publicSubmit: true,
        module: "calendar",
        title: selected.title,
        status: "BOOKED",
        data: {
          date: selected.data.date,
          time: selected.data.time,
          guestName: guest.name,
          guestEmail: guest.email,
          notes: guest.notes,
        },
      }),
    });
    setBooked(true);
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-20">
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// DISCOVERY CALL</span>
        <h1 className="mt-2 text-3xl font-bold">Schedule an Automation Consultation</h1>

        {booked ? (
          <div className="mt-8 rounded-2xl border border-[#00E5FF]/30 bg-[#131C31] p-10 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#00E5FF]" />
            <h2 className="mt-4 text-xl font-bold">Consultation Confirmed</h2>
            <p className="mt-2 text-sm text-[#F8FAFC]/70">
              {selected?.data.date} at {selected?.data.time} — confirmation sent to {guest.email}.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-6">
              <h2 className="text-sm font-bold">1. Select an Available Time</h2>
              {slots.length === 0 && (
                <p className="text-xs text-[#F8FAFC]/60">
                  No open slots posted yet. Use Contact Sales for custom scheduling.
                </p>
              )}
              {slots.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelected(s)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-xs transition ${
                    selected?.id === s.id
                      ? "border-[#00E5FF] bg-[#00E5FF]/10 text-[#00E5FF]"
                      : "border-white/10 bg-[#0B1120] hover:border-white/25"
                  }`}
                >
                  <Calendar className="h-4 w-4 shrink-0" />
                  <div>
                    <div className="font-semibold">{s.data.date}</div>
                    <div className="text-[#F8FAFC]/60">{s.data.time}</div>
                  </div>
                </button>
              ))}
            </div>

            <form
              onSubmit={confirmBooking}
              className="space-y-4 rounded-2xl border border-white/10 bg-[#131C31] p-6"
            >
              <h2 className="text-sm font-bold">2. Your Details</h2>
              <input
                type="text"
                required
                placeholder="Your Name"
                value={guest.name}
                onChange={(e) => setGuest({ ...guest, name: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
              />
              <input
                type="email"
                required
                placeholder="Work Email"
                value={guest.email}
                onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
              />
              <textarea
                rows={3}
                placeholder="What would you like to automate?"
                value={guest.notes}
                onChange={(e) => setGuest({ ...guest, notes: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-xs"
              />
              <button
                type="submit"
                disabled={!selected}
                className="w-full rounded-lg bg-[#3B82F6] py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB] disabled:opacity-40"
              >
                Confirm Booking
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
