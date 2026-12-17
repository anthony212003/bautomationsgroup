"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import { Send, CheckCircle2 } from "lucide-react";

export default function ContactSalesPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await fetch("/api/admin/crm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, source: "Contact Sales" }),
      });
    } catch {
      // Fallback gracefully if CRM table is still initializing
    }
    setLoading(false);
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 py-20">
        <p className="font-mono text-xs uppercase tracking-widest text-[#00E5FF]">
          // ENTERPRISE INQUIRY
        </p>
        <h1 className="mt-3 text-4xl font-bold">Contact Sales</h1>
        <p className="mt-3 text-[#F8FAFC]/70">
          Tell us about your current operational bottlenecks and our architects will prepare a custom automation blueprint.
        </p>

        {submitted ? (
          <div className="mt-10 rounded-2xl border border-[#00E5FF]/40 bg-[#131C31] p-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#00E5FF]" />
            <h2 className="mt-4 text-xl font-bold">Inquiry Received</h2>
            <p className="mt-2 text-sm text-[#F8FAFC]/70">
              Our engineering team will follow up within 1 business day.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-10 space-y-5 rounded-2xl border border-white/10 bg-[#131C31] p-8">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">Full Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#0B1120] px-4 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">Work Email</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-white/15 bg-[#0B1120] px-4 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">Company</label>
                <input
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-white/15 bg-[#0B1120] px-4 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">Workflow Goals & Bottlenecks</label>
              <textarea
                rows={4}
                required
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                className="mt-2 w-full rounded-lg border border-white/15 bg-[#0B1120] px-4 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#3B82F6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2563EB] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              {loading ? "Sending..." : "Submit Enterprise Inquiry"}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
