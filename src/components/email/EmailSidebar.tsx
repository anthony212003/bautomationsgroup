"use client";

import { Inbox, Send, FileEdit, Star, Archive, Trash2, PenSquare, Tag } from "lucide-react";
import { MailFolder, MAIL_LABELS } from "./types";

interface Props {
  activeFolder: MailFolder;
  activeLabel: string | null;
  unreadCount: number;
  draftCount: number;
  onSelectFolder: (folder: MailFolder) => void;
  onSelectLabel: (label: string | null) => void;
  onOpenCompose: () => void;
}

export function EmailSidebar({
  activeFolder,
  activeLabel,
  unreadCount,
  draftCount,
  onSelectFolder,
  onSelectLabel,
  onOpenCompose,
}: Props) {
  const folders: { id: MailFolder; label: string; icon: typeof Inbox; count?: number }[] = [
    { id: "inbox", label: "Inbox", icon: Inbox, count: unreadCount },
    { id: "starred", label: "Starred", icon: Star },
    { id: "sent", label: "Sent", icon: Send },
    { id: "drafts", label: "Drafts", icon: FileEdit, count: draftCount },
    { id: "archive", label: "Archive", icon: Archive },
    { id: "trash", label: "Trash", icon: Trash2 },
  ];

  return (
    <aside className="flex w-full shrink-0 flex-col gap-6 border-b border-white/10 bg-[#131C31]/70 p-4 lg:w-56 lg:border-b-0 lg:border-r">
      <button
        type="button"
        onClick={onOpenCompose}
        className="flex items-center justify-center gap-2 rounded-xl bg-[#3B82F6] px-4 py-3 text-xs font-bold text-white shadow-lg shadow-[#3B82F6]/25 transition hover:bg-[#2563EB]"
      >
        <PenSquare className="h-4 w-4" />
        Compose
      </button>

      <nav className="space-y-1">
        {folders.map((f) => {
          const Icon = f.icon;
          const active = activeFolder === f.id && !activeLabel;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                onSelectLabel(null);
                onSelectFolder(f.id);
              }}
              className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition ${
                active
                  ? "bg-[#00E5FF]/15 font-semibold text-[#00E5FF]"
                  : "text-[#F8FAFC]/75 hover:bg-white/5 hover:text-[#F8FAFC]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4" />
                {f.label}
              </span>
              {f.count ? (
                <span className="rounded-full bg-[#00E5FF]/20 px-2 py-0.5 text-[10px] font-bold text-[#00E5FF]">
                  {f.count}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div>
        <p className="px-3 font-mono text-[10px] uppercase tracking-wider text-[#F8FAFC]/40">
          Labels
        </p>
        <div className="mt-2 space-y-1">
          {MAIL_LABELS.map((lbl) => {
            const active = activeLabel === lbl;
            return (
              <button
                key={lbl}
                type="button"
                onClick={() => onSelectLabel(active ? null : lbl)}
                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-xs transition ${
                  active
                    ? "bg-[#9333EA]/20 font-semibold text-[#00E5FF]"
                    : "text-[#F8FAFC]/65 hover:bg-white/5 hover:text-[#F8FAFC]"
                }`}
              >
                <Tag className="h-3.5 w-3.5 text-[#9333EA]" />
                {lbl}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
