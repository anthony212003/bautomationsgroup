"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserPlus, Trash2, Shield, CheckCircle2 } from "lucide-react";

interface UserRecord {
  id: number;
  name: string;
  email: string;
  company: string;
  role: "ADMIN" | "CLIENT";
  plan_slug: string;
  account_status: string;
  wallet_balance: number;
}

export default function AdminAccountsPage() {
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  async function loadUsers() {
    const res = await fetch("/api/admin/users");
    if (res.ok) setUsers(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleUpdate(id: number, patch: Partial<UserRecord>) {
    setNotice("");
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) {
      setNotice("Account updated.");
      loadUsers();
    }
  }

  async function handleDelete(id: number, email: string) {
    if (!confirm(`Delete account ${email}?`)) return;
    const res = await fetch(`/api/admin/users?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice(`Removed ${email}.`);
      loadUsers();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="font-mono text-xs uppercase text-[#00E5FF]">// ACCESS & USERS</span>
          <h1 className="mt-1 text-2xl font-bold">Admin & Client Accounts</h1>
        </div>
        <Link
          href="/admin/users/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB]"
        >
          <UserPlus className="h-4 w-4" />
          Add User Manually
        </Link>
      </div>

      {notice && (
        <div className="rounded-lg border border-[#00E5FF]/30 bg-[#00E5FF]/10 px-4 py-2.5 text-xs text-[#00E5FF]">
          {notice}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#F8FAFC]/60">Loading accounts...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#131C31]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0B1120]/60 font-mono uppercase text-[#F8FAFC]/60">
              <tr>
                <th className="px-4 py-3.5">User / Company</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Plan</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Wallet</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02]">
                  <td className="px-4 py-3.5">
                    <div className="font-semibold text-[#F8FAFC]">{u.name}</div>
                    <div className="text-[#F8FAFC]/55">{u.email}</div>
                    {u.company && <div className="text-[11px] text-[#00E5FF]">{u.company}</div>}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={u.role || "CLIENT"}
                      onChange={(e) =>
                        handleUpdate(u.id, { role: e.target.value as "ADMIN" | "CLIENT" })
                      }
                      className="rounded border border-white/15 bg-[#0B1120] px-2 py-1 text-xs"
                    >
                      <option value="CLIENT">CLIENT</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5 capitalize">{u.plan_slug || "core"}</td>
                  <td className="px-4 py-3.5">
                    <select
                      value={u.account_status || "ACTIVE"}
                      onChange={(e) => handleUpdate(u.id, { account_status: e.target.value })}
                      className="rounded border border-white/15 bg-[#0B1120] px-2 py-1 text-xs"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="PENDING_PAYMENT">PENDING_PAYMENT</option>
                      <option value="SUSPENDED">SUSPENDED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5 font-mono">
                    ${Number(u.wallet_balance || 0).toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(u.id, u.email)}
                      className="inline-flex items-center gap-1 rounded border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
