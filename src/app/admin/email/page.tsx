"use client";

import { useEffect, useMemo, useState } from "react";
import { EmailMessage, MailFolder } from "@/components/email/types";
import { EmailSidebar } from "@/components/email/EmailSidebar";
import { EmailThreadList } from "@/components/email/EmailThreadList";
import { EmailReadingPane } from "@/components/email/EmailReadingPane";
import { EmailComposer, ComposeDraft } from "@/components/email/EmailComposer";

export default function EmailSystemPage() {
  const [messages, setMessages] = useState<EmailMessage[]>([]);
  const [folder, setFolder] = useState<MailFolder>("inbox");
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "starred">("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [checkedIds, setCheckedIds] = useState<number[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState<ComposeDraft>({ to: "", subject: "", body: "" });

  async function loadMessages() {
    const res = await fetch("/api/admin/modules?module=email");
    if (res.ok) {
      const items: EmailMessage[] = await res.json();
      setMessages(items.sort((a, b) => b.id - a.id));
    }
  }

  useEffect(() => {
    loadMessages();
  }, []);

  async function patchMessage(msg: EmailMessage, dataUpdates: Partial<EmailMessage["data"]>, status?: string) {
    await fetch("/api/admin/modules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: msg.id,
        status: status || msg.status,
        data: { ...msg.data, ...dataUpdates },
      }),
    });
    loadMessages();
  }

  async function deleteMessage(msg: EmailMessage) {
    if (msg.data.folder === "trash") {
      await fetch(`/api/admin/modules?id=${msg.id}`, { method: "DELETE" });
      if (selectedId === msg.id) setSelectedId(null);
      loadMessages();
    } else {
      await patchMessage(msg, { folder: "trash" }, "TRASH");
      if (selectedId === msg.id) setSelectedId(null);
    }
  }

  const normalized = useMemo<EmailMessage[]>(
    () =>
      messages.map((m) => {
        const fallbackFolder: MailFolder =
          m.status === "DRAFT"
            ? "drafts"
            : m.status === "SENT" || m.status === "QUEUED_N8N"
            ? "sent"
            : "inbox";
        return {
          ...m,
          data: {
            folder: fallbackFolder,
            read: true,
            starred: false,
            ...m.data,
          },
        };
      }),
    [messages]
  );

  const visibleMessages = useMemo(() => {
    return normalized.filter((m) => {
      if (activeLabel) {
        if (m.data.label !== activeLabel || m.data.folder === "trash") return false;
      } else if (folder === "starred") {
        if (!m.data.starred || m.data.folder === "trash") return false;
      } else if (m.data.folder !== folder) {
        return false;
      }

      if (filter === "unread" && m.data.read !== false) return false;
      if (filter === "starred" && !m.data.starred) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const hay = `${m.title} ${m.data.from || ""} ${m.data.to || ""} ${m.data.body || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [normalized, folder, activeLabel, filter, search]);

  const selectedMessage = useMemo(
    () => normalized.find((m) => m.id === selectedId) || null,
    [normalized, selectedId]
  );

  function handleSelectMessage(msg: EmailMessage) {
    if (msg.data.folder === "drafts") {
      setDraft({
        draftId: msg.id,
        to: msg.data.to || "",
        cc: msg.data.cc || "",
        bcc: msg.data.bcc || "",
        subject: msg.title === "(Draft)" ? "" : msg.title,
        body: msg.data.body || "",
        label: msg.data.label || "Clients",
      });
      setComposerOpen(true);
      return;
    }
    setSelectedId(msg.id);
    if (msg.data.read === false) {
      patchMessage(msg, { read: true });
    }
  }

  function handleReply(msg: EmailMessage) {
    const replyTo = msg.data.folder === "sent" ? msg.data.to || "" : msg.data.from || "";
    setDraft({
      to: replyTo,
      subject: msg.title.startsWith("Re:") ? msg.title : `Re: ${msg.title}`,
      body: `\n\n--- On ${msg.created_at}, ${replyTo} wrote: ---\n${msg.data.body || ""}`,
      label: msg.data.label || "Clients",
      threadId: msg.data.threadId,
    });
    setComposerOpen(true);
  }

  function handleForward(msg: EmailMessage) {
    setDraft({
      to: "",
      subject: msg.title.startsWith("Fwd:") ? msg.title : `Fwd: ${msg.title}`,
      body: `\n\n--- Forwarded Message ---\nFrom: ${msg.data.from || ""}\nDate: ${msg.created_at}\nSubject: ${msg.title}\n\n${msg.data.body || ""}`,
      label: msg.data.label || "Clients",
    });
    setComposerOpen(true);
  }

  async function handleBulkArchive() {
    for (const id of checkedIds) {
      const target = normalized.find((m) => m.id === id);
      if (target) await patchMessage(target, { folder: "archive" }, "ARCHIVED");
    }
    setCheckedIds([]);
  }

  async function handleBulkDelete() {
    for (const id of checkedIds) {
      const target = normalized.find((m) => m.id === id);
      if (target) await deleteMessage(target);
    }
    setCheckedIds([]);
  }

  const unreadCount = normalized.filter((m) => m.data.folder === "inbox" && m.data.read === false).length;
  const draftCount = normalized.filter((m) => m.data.folder === "drafts").length;

  return (
    <div className="space-y-4">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// DOMAIN MAIL WORKSPACE</span>
        <h1 className="mt-1 text-2xl font-bold">B Automations Mail</h1>
      </div>

      <div className="flex min-h-[74vh] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#131C31]/50 shadow-2xl lg:flex-row">
        <EmailSidebar
          activeFolder={folder}
          activeLabel={activeLabel}
          unreadCount={unreadCount}
          draftCount={draftCount}
          onSelectFolder={(f) => {
            setFolder(f);
            setSelectedId(null);
            setCheckedIds([]);
          }}
          onSelectLabel={(lbl) => {
            setActiveLabel(lbl);
            setSelectedId(null);
          }}
          onOpenCompose={() => {
            setDraft({ to: "", subject: "", body: "", label: "Clients" });
            setComposerOpen(true);
          }}
        />

        <EmailThreadList
          messages={visibleMessages}
          selectedId={selectedId}
          checkedIds={checkedIds}
          search={search}
          filter={filter}
          onSearchChange={setSearch}
          onFilterChange={setFilter}
          onSelectMessage={handleSelectMessage}
          onToggleCheck={(id) =>
            setCheckedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
          }
          onToggleStar={(msg) => patchMessage(msg, { starred: !msg.data.starred })}
          onBulkArchive={handleBulkArchive}
          onBulkDelete={handleBulkDelete}
          onRefresh={loadMessages}
        />

        <EmailReadingPane
          message={selectedMessage}
          onReply={handleReply}
          onForward={handleForward}
          onToggleStar={(msg) => patchMessage(msg, { starred: !msg.data.starred })}
          onArchive={(msg) => {
            patchMessage(msg, { folder: "archive" }, "ARCHIVED");
            setSelectedId(null);
          }}
          onDelete={deleteMessage}
          onChangeLabel={(msg, label) => patchMessage(msg, { label })}
        />
      </div>

      <EmailComposer
        open={composerOpen}
        initialDraft={draft}
        onClose={() => setComposerOpen(false)}
        onSentOrSaved={loadMessages}
      />
    </div>
  );
}
