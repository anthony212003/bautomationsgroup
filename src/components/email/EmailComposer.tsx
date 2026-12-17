"use client";

import { useState, useEffect } from "react";
import { X, Send, Save, Minimize2, Maximize2 } from "lucide-react";
import { MAIL_LABELS } from "./types";

export interface ComposeDraft {
  draftId?: number;
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
  label?: string;
  threadId?: string;
}

interface Props {
  open: boolean;
  initialDraft: ComposeDraft;
  onClose: () => void;
  onSentOrSaved: () => void;
}

export function EmailComposer({ open, initialDraft, onClose, onSentOrSaved }: Props) {
  const [form, setForm] = useState<ComposeDraft>(initialDraft);
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(initialDraft);
    setError("");
    setMinimized(false);
  }, [initialDraft, open]);

  if (!open) return null;

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSending(true);
    try {
      const res = await fetch("/api/admin/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send email.");
      } else {
        onSentOrSaved();
        onClose();
      }
    } catch {
      setError("Network error while sending email.");
    } finally {
      setSending(false);
    }
  }

  async function handleSaveDraft() {
    setSending(true);
    await fetch("/api/admin/modules", {
      method: form.draftId ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: form.draftId,
        module: "email",
        title: form.subject || "(Draft)",
        status: "DRAFT",
        data: {
          folder: "drafts",
          to: form.to,
          cc: form.cc || "",
          bcc: form.bcc || "",
          body: form.body,
          label: form.label || "Clients",
          read: true,
        },
      }),
    });
    setSending(false);
    onSentOrSaved();
    onClose();
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 w-full max-w-lg overflow-hidden rounded-2xl border border-[#00E5FF]/35 bg-[#131C31] shadow-2xl">
      {/* Header Bar */}
      <div className="flex items-center justify-between bg-[#0B1120] px-4 py-2.5 border-b border-white/10">
        <span className="text-xs font-bold text-[#F8FAFC]">
          {form.subject || "New Message"}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMinimized(!minimized)}
            className="rounded p-1 text-[#F8FAFC]/60 hover:bg-white/10 hover:text-white"
          >
            {minimized ? <Maximize2 className="h-3.5 w-3.5" /> : <Minimize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#F8FAFC]/60 hover:bg-white/10 hover:text-rose-400"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!minimized && (
        <form onSubmit={handleSend} className="p-4 space-y-3 text-xs">
          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-rose-300">
              {error}
            </div>
          )}

          <div className="flex items-center gap-2 border-b border-white/10 pb-2">
            <input
              type="email"
              required
              placeholder="To"
              value={form.to}
              onChange={(e) => setForm({ ...form, to: e.target.value })}
              className="flex-1 bg-transparent text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowCcBcc(!showCcBcc)}
              className="text-[11px] text-[#00E5FF] hover:underline"
            >
              Cc/Bcc
            </button>
          </div>

          {showCcBcc && (
            <div className="grid grid-cols-2 gap-2 border-b border-white/10 pb-2">
              <input
                type="text"
                placeholder="Cc"
                value={form.cc || ""}
                onChange={(e) => setForm({ ...form, cc: e.target.value })}
                className="bg-transparent text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Bcc"
                value={form.bcc || ""}
                onChange={(e) => setForm({ ...form, bcc: e.target.value })}
                className="bg-transparent text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:outline-none"
              />
            </div>
          )}

          <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2">
            <input
              type="text"
              required
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              className="flex-1 bg-transparent text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:outline-none"
            />
            <select
              value={form.label || "Clients"}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              className="rounded border border-white/10 bg-[#0B1120] px-2 py-1 text-[11px] text-[#F8FAFC]"
            >
              {MAIL_LABELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={7}
            required
            placeholder="Write your message..."
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            className="w-full resize-none rounded-lg border border-white/10 bg-[#0B1120] p-3 text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:border-[#00E5FF] focus:outline-none"
          />

          <div className="flex items-center justify-between pt-1">
            <button
              type="submit"
              disabled={sending}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-4 py-2 font-semibold text-white transition hover:bg-[#2563EB] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              {sending ? "Sending..." : "Send"}
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={sending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-[#F8FAFC]/80 hover:border-[#00E5FF]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Draft
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
