"use client";

import { Reply, Forward, Star, Archive, Trash2, Mail, Tag } from "lucide-react";
import { EmailMessage, MAIL_LABELS } from "./types";

interface Props {
  message: EmailMessage | null;
  onReply: (msg: EmailMessage) => void;
  onForward: (msg: EmailMessage) => void;
  onToggleStar: (msg: EmailMessage) => void;
  onArchive: (msg: EmailMessage) => void;
  onDelete: (msg: EmailMessage) => void;
  onChangeLabel: (msg: EmailMessage, label: string) => void;
}

export function EmailReadingPane({
  message,
  onReply,
  onForward,
  onToggleStar,
  onArchive,
  onDelete,
  onChangeLabel,
}: Props) {
  if (!message) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center p-10 text-center text-[#F8FAFC]/40">
        <Mail className="h-10 w-10 text-[#00E5FF]/30" />
        <p className="mt-3 text-sm font-medium text-[#F8FAFC]/60">Select a message to read</p>
        <p className="mt-1 text-xs">Choose an email from the list or click Compose to start a thread.</p>
      </div>
    );
  }

  const sender = message.data.from || "hello@bautomationsgroup.com";
  const recipient = message.data.to || "hello@bautomationsgroup.com";

  return (
    <div className="flex flex-1 flex-col bg-[#131C31]/40">
      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onReply(message)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#3B82F6] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2563EB]"
          >
            <Reply className="h-3.5 w-3.5" /> Reply
          </button>
          <button
            type="button"
            onClick={() => onForward(message)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#0B1120] px-3 py-1.5 text-xs font-medium text-[#F8FAFC]/85 transition hover:border-[#00E5FF]"
          >
            <Forward className="h-3.5 w-3.5" /> Forward
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#0B1120] px-2 py-1">
            <Tag className="h-3 w-3 text-[#9333EA]" />
            <select
              value={message.data.label || "Clients"}
              onChange={(e) => onChangeLabel(message, e.target.value)}
              className="bg-transparent text-[11px] text-[#F8FAFC] focus:outline-none"
            >
              {MAIL_LABELS.map((l) => (
                <option key={l} value={l} className="bg-[#0B1120]">
                  {l}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => onToggleStar(message)}
            title="Star Message"
            className="rounded-lg border border-white/10 bg-[#0B1120] p-2 text-[#F8FAFC]/70 hover:text-amber-400"
          >
            <Star className={`h-3.5 w-3.5 ${message.data.starred ? "fill-amber-400 text-amber-400" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => onArchive(message)}
            title="Archive"
            className="rounded-lg border border-white/10 bg-[#0B1120] p-2 text-[#F8FAFC]/70 hover:text-[#00E5FF]"
          >
            <Archive className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(message)}
            title="Delete"
            className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Email Header & Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        <div className="border-b border-white/10 pb-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold text-[#F8FAFC]">{message.title}</h2>
            <span className="rounded-full border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#00E5FF]">
              {message.status}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3B82F6]/20 font-bold text-[#00E5FF]">
                {sender.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-semibold text-[#F8FAFC]">{sender}</p>
                <p className="text-[#F8FAFC]/55">To: {recipient}</p>
              </div>
            </div>
            <span className="font-mono text-[11px] text-[#F8FAFC]/50">{message.created_at}</span>
          </div>
        </div>

        <div className="whitespace-pre-wrap text-sm leading-relaxed text-[#F8FAFC]/90">
          {message.data.body || "(No content)"}
        </div>
      </div>
    </div>
  );
}
