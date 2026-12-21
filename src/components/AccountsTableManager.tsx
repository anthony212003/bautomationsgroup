"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  UserPlus,
  Pencil,
  Trash2,
  Wallet,
  Users,
  Check,
  X,
} from "lucide-react";

export interface ManagedUser {
  id: number;
  name: string;
  email: string;
  company: string;
  role: "ADMIN" | "CLIENT";
  plan_slug: string;
  account_status: string;
  wallet_balance: number;
  active_promo?: string;
  parent_account_email?: string;
}

interface PlanOption {
  id: number;
  slug?: string;
  name?: string;
  Name?: string;
}

export default function AccountsTableManager({
  accountType,
}: {
  accountType: "ADMIN" | "CLIENT";
}) {
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  // Inline editing state
  const [inlineEdit, setInlineEdit] = useState<{
    id: number;
    field: keyof ManagedUser;
    value: string;
  } | null>(null);

  // Full row edit modal state
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);

  // Wallet Top-Up authorization form modal
  const [topUpUser, setTopUpUser] = useState<ManagedUser | null>(null);
  const [topUpAmount, setTopUpAmount] = useState("50");
  const [topUpAuthRef, setTopUpAuthRef] = useState("");
  const [syncTwilio, setSyncTwilio] = useState(true);
  const [submittingTopUp, setSubmittingTopUp] = useState(false);

  // Multi-user client sub-account modal
  const [teamOwner, setTeamOwner] = useState<ManagedUser | null>(null);
  const [subUserForm, setSubUserForm] = useState({ name: "", email: "", password: "" });

  async function loadAll() {
    const [uRes, pRes] = await Promise.all([
      fetch("/api/admin/users"),
      fetch("/api/admin/plans"),
    ]);
    if (uRes.ok) setUsers(await uRes.json());
    if (pRes.ok) setPlans(await pRes.json());
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);
  async function patchUser(id: number, patch: Partial<ManagedUser>) {
    setNotice("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      setNotice("Account updated.");
      setInlineEdit(null);
      setEditingUser(null);
      loadAll();
    }
  }

  async function deleteUser(id: number, email: string) {
    if (!confirm(`Delete account ${email}?`)) return;
    const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice(`Deleted ${email}.`);
      loadAll();
    }
  }

  async function handleAuthorizeTopUp(e: React.FormEvent) {
    e.preventDefault();
    if (!topUpUser) return;
    setSubmittingTopUp(true);
    const added = Number(topUpAmount) || 0;
    const newBalance = Number((Number(topUpUser.wallet_balance || 0) + added).toFixed(2));

    await patchUser(topUpUser.id, { wallet_balance: newBalance });

    if (syncTwilio) {
      await fetch("/api/admin/twilio/topup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: topUpUser.id,
          email: topUpUser.email,
          company: topUpUser.company,
          amount: added,
          authorizationNote: topUpAuthRef,
        }),
      }).catch(() => null);
    }

    setSubmittingTopUp(false);
    setTopUpUser(null);
    setTopUpAmount("50");
    setTopUpAuthRef("");
    setNotice(`Authorized $${added.toFixed(2)} top-up for ${topUpUser.email}.`);
  }

  async function handleAddSubUser(e: React.FormEvent) {
    e.preventDefault();
    if (!teamOwner) return;
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: subUserForm.name,
        email: subUserForm.email,
        password: subUserForm.password,
        company: teamOwner.company,
        role: "CLIENT",
        plan_slug: teamOwner.plan_slug,
        account_status: "ACTIVE",
        parent_account_email: teamOwner.email,
      }),
    });
    if (res.ok) {
      setTeamOwner(null);
      setSubUserForm({ name: "", email: "", password: "" });
      setNotice(`Added dashboard team member to ${teamOwner.company || teamOwner.email}.`);
      loadAll();
    }
  }

  const filtered = users
    .filter((u) => u.role === accountType)
    .filter((u) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return Object.values(u).some((val) => String(val ?? "").toLowerCase().includes(q));
    });

  const planOptions =
    plans.length > 0
      ? plans.map((p) => ({
          slug: p.slug || String(p.id),
          label: p.name || p.Name || p.slug || String(p.id),
        }))
      : [
          { slug: "starter", label: "Growth Automation" },
          { slug: "scale", label: "Scale Infrastructure" },
          { slug: "enterprise", label: "Enterprise Dedicated" },
        ];
  function renderEditableCell(u: ManagedUser, field: keyof ManagedUser) {
    const isEditing = inlineEdit?.id === u.id && inlineEdit.field === field;
    if (isEditing) {
      return (
        <div className="flex items-center gap-1">
          <input
            autoFocus
            type="text"
            value={inlineEdit.value}
            onChange={(e) => setInlineEdit({ ...inlineEdit, value: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter") patchUser(u.id, { [field]: inlineEdit.value });
              if (e.key === "Escape") setInlineEdit(null);
            }}
            className="w-32 rounded border border-[#00E5FF] bg-[#0B1120] px-2 py-1 text-xs text-white"
          />
          <button type="button" onClick={() => patchUser(u.id, { [field]: inlineEdit.value })} className="text-emerald-400">
            <Check className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => setInlineEdit(null)} className="text-rose-400">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      );
    }

    return (
      <span
        onClick={() => setInlineEdit({ id: u.id, field, value: String(u[field] ?? "") })}
        title="Click to edit inline"
        className="cursor-pointer rounded px-1.5 py-0.5 hover:bg-white/10"
      >
        {String(u[field] || "—")}
      </span>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs uppercase text-[#00E5FF]">// {accountType} DIRECTORY</span>
          <h1 className="mt-1 text-2xl font-bold">{accountType === "ADMIN" ? "Admin Accounts" : "Client Accounts"}</h1>
        </div>

        <Link
          href={accountType === "ADMIN" ? "/admin/accounts/admin/new" : "/admin/accounts/clients/new"}
          className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <UserPlus className="h-4 w-4" />
          Add {accountType === "ADMIN" ? "Admin" : "Client"} Manually
        </Link>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#00E5FF]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email, company, plan, promo, status, or balance..."
          className="w-full rounded-xl border border-white/15 bg-[#131C31] py-2 pl-10 pr-4 text-xs text-white placeholder:text-[#F8FAFC]/40 focus:border-[#00E5FF] focus:outline-none"
        />
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-[#0B1120] font-mono uppercase text-[#F8FAFC]/60">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Plan</th>
              <th className="px-4 py-3">Active Promotion</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Wallet</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-[#F8FAFC]/50">Loading accounts...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-8 text-center text-[#F8FAFC]/50">No matching accounts found.</td></tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3 font-medium text-white">
                    {renderEditableCell(u, "name")}
                    {u.parent_account_email && (
                      <span className="mt-0.5 block text-[10px] text-[#00E5FF]">Sub-user of {u.parent_account_email}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">{renderEditableCell(u, "email")}</td>
                  <td className="px-4 py-3">{renderEditableCell(u, "company")}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.plan_slug || "starter"}
                      onChange={(e) => patchUser(u.id, { plan_slug: e.target.value })}
                      className="rounded-lg border border-white/15 bg-[#0B1120] px-2.5 py-1.5 text-xs text-white focus:border-[#00E5FF] focus:outline-none"
                    >
                      {planOptions.map((opt) => (
                        <option key={opt.slug} value={opt.slug}>{opt.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 font-mono text-[#00E5FF]">{renderEditableCell(u, "active_promo")}</td>
                  <td className="px-4 py-3">{renderEditableCell(u, "account_status")}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-white">${Number(u.wallet_balance || 0).toFixed(2)}</span>
                      <button
                        type="button"
                        onClick={() => setTopUpUser(u)}
                        className="inline-flex items-center gap-1 rounded bg-[#00E5FF]/15 px-2 py-1 text-[11px] font-semibold text-[#00E5FF] hover:bg-[#00E5FF]/25"
                      >
                        <Wallet className="h-3 w-3" /> Top Up
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      {accountType === "CLIENT" && (
                        <button
                          type="button"
                          onClick={() => setTeamOwner(u)}
                          title="Add Team User to Client Dashboard"
                          className="rounded-lg border border-white/15 bg-[#0B1120] px-2.5 py-1.5 text-[11px] text-[#00E5FF] hover:border-[#00E5FF]"
                        >
                          <Users className="inline h-3.5 w-3.5 mr-1" />+User
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingUser(u)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#0B1120] px-2.5 py-1.5 text-[11px] text-white hover:border-[#00E5FF]"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteUser(u.id, u.email)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] text-rose-400 hover:bg-rose-500/20"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-white/15 bg-[#131C31] p-6">
            <h2 className="text-lg font-bold">Edit Account — {editingUser.email}</h2>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-[#F8FAFC]/70 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editingUser.name}
                  onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-[#F8FAFC]/70 mb-1">Company</label>
                <input
                  type="text"
                  value={editingUser.company}
                  onChange={(e) => setEditingUser({ ...editingUser, company: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#F8FAFC]/70 mb-1">Active Promo</label>
                  <input
                    type="text"
                    value={editingUser.active_promo || ""}
                    onChange={(e) => setEditingUser({ ...editingUser, active_promo: e.target.value.toUpperCase() })}
                    className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 font-mono uppercase"
                  />
                </div>
                <div>
                  <label className="block text-[#F8FAFC]/70 mb-1">Status</label>
                  <select
                    value={editingUser.account_status}
                    onChange={(e) => setEditingUser({ ...editingUser, account_status: e.target.value })}
                    className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingUser(null)} className="rounded-lg border border-white/15 px-4 py-2 text-xs">Cancel</button>
              <button
                type="button"
                onClick={() => patchUser(editingUser.id, {
                  name: editingUser.name,
                  company: editingUser.company,
                  active_promo: editingUser.active_promo,
                  account_status: editingUser.account_status,
                })}
                className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {topUpUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={handleAuthorizeTopUp} className="w-full max-w-md space-y-4 rounded-2xl border border-[#00E5FF]/30 bg-[#131C31] p-6 text-xs">
            <h2 className="text-lg font-bold text-[#00E5FF]">Authorize Wallet Top-Up</h2>
            <p className="text-[#F8FAFC]/70">
              Account: <span className="text-white font-semibold">{topUpUser.email}</span> (Current: ${Number(topUpUser.wallet_balance || 0).toFixed(2)})
            </p>
            <div>
              <label className="block text-[#F8FAFC]/70 mb-1">Authorized Top-Up Amount ($ USD)</label>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2 text-sm font-bold text-[#00E5FF]"
              />
            </div>
            <div>
              <label className="block text-[#F8FAFC]/70 mb-1">Authorization Reference / Invoice Note *</label>
              <input
                type="text"
                required
                placeholder="e.g. Client signed ACH auth #402"
                value={topUpAuthRef}
                onChange={(e) => setTopUpAuthRef(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2"
              />
            </div>
            <label className="flex items-center gap-2 text-[#F8FAFC]/80">
              <input type="checkbox" checked={syncTwilio} onChange={(e) => setSyncTwilio(e.target.checked)} />
              Reflect top-up in Client&apos;s Twilio Account Balance
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setTopUpUser(null)} className="rounded-lg border border-white/15 px-4 py-2 text-xs">Cancel</button>
              <button type="submit" disabled={submittingTopUp} className="rounded-lg bg-[#00E5FF] px-4 py-2 text-xs font-bold text-[#0B1120]">
                {submittingTopUp ? "Authorizing..." : "Authorize & Credit Wallet"}
              </button>
            </div>
          </form>
        </div>
      )}

      {teamOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={handleAddSubUser} className="w-full max-w-md space-y-4 rounded-2xl border border-white/15 bg-[#131C31] p-6 text-xs">
            <h2 className="text-lg font-bold">Add User to {teamOwner.company || teamOwner.name}</h2>
            <p className="text-[#F8FAFC]/70">Grants an additional team member login access to this client&apos;s workspace.</p>
            <input type="text" required placeholder="Team Member Full Name" value={subUserForm.name} onChange={(e) => setSubUserForm({ ...subUserForm, name: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            <input type="email" required placeholder="Team Member Email" value={subUserForm.email} onChange={(e) => setSubUserForm({ ...subUserForm, email: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            <input type="password" required minLength={8} placeholder="Temporary Password (min 8 chars)" value={subUserForm.password} onChange={(e) => setSubUserForm({ ...subUserForm, password: e.target.value })} className="w-full rounded-lg border border-white/15 bg-[#0B1120] px-3 py-2" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setTeamOwner(null)} className="rounded-lg border border-white/15 px-4 py-2 text-xs">Cancel</button>
              <button type="submit" className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white">Grant Dashboard Access</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
