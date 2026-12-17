"use client";

import { Search, Star, Archive, Trash2, CheckSquare, Square, RefreshCw } from "lucide-react";
import { EmailMessage } from "./types";

interface Props {
  messages: EmailMessage[];
  selectedId: number | null;
  checkedIds: number[];
  search: string;
  filter: "all" | "unread" | "starred";
  onSearchChange: (v: string) => void;
  onFilterChange: (f: "all" | "unread" | "starred") => void;
  onSelectMessage: (msg: EmailMessage) => void;
  onToggleCheck: (id: number) => void;
  onToggleStar: (msg: EmailMessage) => void;
  onBulkArchive: () => void;
  onBulkDelete: () => void;
  onRefresh: () => void;
}

export function EmailThreadList({
  messages,
  selectedId,
  checkedIds,
  search,
  filter,
  onSearchChange,
  onFilterChange,
  onSelectMessage,
  onToggleCheck,
  onToggleStar,
  onBulkArchive,
  onBulkDelete,
  onRefresh,
}: Props) {
  return (
    <section className="flex w-full shrink-0 flex-col border-b border-white/10 bg-[#0B1120]/60 lg:w-96 lg:border-b-0 lg:border-r">
      <div className="space-y-2.5 border-b border-white/10 p-3">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#F8FAFC]/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search mail..."
            className="w-full rounded-lg border border-white/10 bg-[#131C31] py-2 pl-8 pr-3 text-xs text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:border-[#00E5FF] focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-1">
            {(["all", "unread", "starred"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => onFilterChange(tab)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                  filter === tab
                    ? "bg-[#00E5FF]/15 text-[#00E5FF]"
                    : "text-[#F8FAFC]/60 hover:bg-white/5"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {checkedIds.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={onBulkArchive}
                  title="Archive Selected"
                  className="rounded p-1.5 text-[#F8FAFC]/70 hover:bg-white/10 hover:text-[#00E5FF]"
                >
                  <Archive className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onBulkDelete}
                  title="Delete Selected"
                  className="rounded p-1.5 text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onRefresh}
              title="Refresh Mail"
              className="rounded p-1.5 text-[#F8FAFC]/60 hover:bg-white/10 hover:text-[#00E5FF]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-h-[68vh] flex-1 divide-y divide-white/5 overflow-y-auto">
        {messages.length === 0 ? (
          <p className="p-8 text-center text-xs text-[#F8FAFC]/45">No messages in this view.</p>
        ) : (
          messages.map((msg) => {
            const isSelected = selectedId === msg.id;
            const isChecked = checkedIds.includes(msg.id);
            const isUnread = msg.data.read === false;
            const party =
              msg.data.folder === "sent" || msg.data.folder === "drafts"
                ? `To: ${msg.data.to || "Unassigned"}`
                : msg.data.from || "Unknown Sender";

            return (
              <div
                key={msg.id}
                onClick={() => onSelectMessage(msg)}
                className={`cursor-pointer p-3.5 transition ${
                  isSelected ? "border-l-2 border-l-[#00E5FF] bg-[#3B82F6]/15" : "hover:bg-white/[0.03]"
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleCheck(msg.id);
                    }}
                    className="mt-0.5 text-[#F8FAFC]/40 hover:text-[#00E5FF]"
                  >
                    {isChecked ? <CheckSquare className="h-3.5 w-3.5 text-[#00E5FF]" /> : <Square className="h-3.5 w-3.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleStar(msg);
                    }}
                    className="mt-0.5 text-[#F8FAFC]/40 hover:text-amber-400"
                  >
                    <Star className={`h-3.5 w-3.5 ${msg.data.starred ? "fill-amber-400 text-amber-400" : ""}`} />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate text-xs ${isUnread ? "font-bold text-white" : "text-[#F8FAFC]/80"}`}>
                        {party}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-[#F8FAFC]/45">{msg.created_at}</span>
                    </div>
                    <p className={`mt-0.5 truncate text-xs ${isUnread ? "font-semibold text-[#00E5FF]" : "text-[#F8FAFC]/90"}`}>
                      {msg.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#F8FAFC]/50">{msg.data.body || ""}</p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
