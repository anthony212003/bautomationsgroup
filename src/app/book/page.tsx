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
    fetch("/api/bookings")
      .then((r) => r.json())
      .then((rows: Slot[]) => setSlots(rows.filter((s) => s.status === "OPEN_SLOT")));
  }, []);

  async function confirmBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        slotId: selected.id,
        title: selected.title,
        date: selected.data?.date,
        time: selected.data?.time,
        guestName: guest.name,
        guestEmail: guest.email,
        notes: guest.notes,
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
          <div className="mt-8 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6 text-sm text-emerald-300">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5" /> Booking Confirmed & Reminder Sent
            </div>
            <p className="mt-2 text-xs text-[#F8FAFC]/80">
              Your consultation for {selected?.data?.date} at {selected?.data?.time} is confirmed. Check your inbox for your calendar reminder.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            <div className="grid gap-3 sm:grid-cols-2">
              {slots.length === 0 ? (
                <p className="text-sm text-[#F8FAFC]/60">No open slots currently available. Please check back shortly.</p>
              ) : (
                slots.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelected(s)}
                    className={`rounded-xl border p-4 text-left transition ${
                      selected?.id === s.id
                        ? "border-[#00E5FF] bg-[#00E5FF]/10"
                        : "border-white/10 bg-[#131C31] hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <Calendar className="h-4 w-4 text-[#00E5FF]" /> {s.title}
                    </div>
                    <p className="mt-1 font-mono text-xs text-[#00E5FF]">
                      {s.data?.date} • {s.data?.time}
                    </p>
                  </button>
                ))
              )}
            </div>

            {selected && (
              <form onSubmit={confirmBooking} className="space-y-3 rounded-2xl border border-white/10 bg-[#131C31] p-6 text-xs">
                <h2 className="text-base font-bold text-white">
                  Confirm {selected.data?.date} at {selected.data?.time}
                </h2>
                <input
                  type="text"
                  required
                  placeholder="Your Full Name"
                  value={guest.name}
                  onChange={(e) => setGuest({ ...guest, name: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm"
                />
                <input
                  type="email"
                  required
                  placeholder="Your Email Address"
                  value={guest.email}
                  onChange={(e) => setGuest({ ...guest, email: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3.5 py-2.5 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Tell us about the workflows you want to automate..."
                  value={guest.notes}
                  onChange={(e) => setGuest({ ...guest, notes: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#0B1120] p-3 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#3B82F6] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
                >
                  Confirm Booking
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
