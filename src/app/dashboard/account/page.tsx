"use client";

import { useEffect, useState } from "react";

interface UserProfile {
  email: string;
  name: string;
  company: string;
  phone?: string;
  email_verified?: boolean;
  phone_verified?: boolean;
  two_factor_enabled?: boolean;
  account_status?: string;
}

export default function AccountSettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  useEffect(() => {
    fetch("/api/user/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setProfile(data.user);
      })
      .finally(() => setLoading(false));
  }, []);
  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update profile");
      setProfile(data.user);
      setMessage({ type: "ok", text: "Account settings saved." });
    } catch (err: unknown) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "Save failed" });
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSave(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ type: "err", text: "New passwords do not match." });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/user/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update password");
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setMessage({ type: "ok", text: "Password updated successfully." });
    } catch (err: unknown) {
      setMessage({ type: "err", text: err instanceof Error ? err.message : "Password failed" });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="p-8 text-slate-400">Loading account details...</div>;
  if (!profile) return <div className="p-8 text-red-400">Unable to load user profile.</div>;
  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 text-slate-100">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Account & Security</h1>
        <p className="text-sm text-slate-400">
          Manage your B Automations Group profile, verification status, and login security.
        </p>
      </div>

      {message && (
        <div
          className={`p-4 rounded-lg border text-sm ${
            message.type === "ok"
              ? "bg-cyan-950/50 border-cyan-500/40 text-cyan-200"
              : "bg-red-950/50 border-red-500/40 text-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <form
        onSubmit={handleProfileSave}
        className="bg-[#0B1426] border border-slate-800 rounded-xl p-6 space-y-6"
      >
        <h2 className="text-lg font-semibold text-cyan-400">Business & Contact Profile</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={profile.name || ""}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full bg-[#050B14] border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-slate-400 mb-1">
              Company Name
            </label>
            <input
              type="text"
              value={profile.company || ""}
              onChange={(e) => setProfile({ ...profile, company: e.target.value })}
              className="w-full bg-[#050B14] border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs uppercase tracking-wider text-slate-400">Email</label>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  profile.email_verified
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                    : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                }`}
              >
                {profile.email_verified ? "Verified" : "Unverified"}
              </span>
            </div>
            <input
              type="email"
              disabled
              value={profile.email}
              className="w-full bg-[#050B14]/60 border border-slate-800 rounded-lg px-3 py-2 text-sm text-slate-400 cursor-not-allowed"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs uppercase tracking-wider text-slate-400">
                Phone Number
              </label>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  profile.phone_verified
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                    : "bg-amber-500/10 text-amber-400 border border-amber-500/30"
                }`}
              >
                {profile.phone_verified ? "Verified" : "Unverified"}
              </span>
            </div>
            <input
              type="tel"
              placeholder="+1 (555) 000-0000"
              value={profile.phone || ""}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full bg-[#050B14] border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          <div>
            <p className="text-sm font-medium text-white">Two-Factor Authentication (2FA)</p>
            <p className="text-xs text-slate-400">
              Require a verification code via email or SMS when signing in.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setProfile({ ...profile, two_factor_enabled: !profile.two_factor_enabled })
            }
            className={`w-12 h-6 rounded-full transition-colors p-1 ${
              profile.two_factor_enabled ? "bg-blue-600" : "bg-slate-700"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                profile.two_factor_enabled ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-sm font-medium text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordSave}
        className="bg-[#0B1426] border border-slate-800 rounded-xl p-6 space-y-4"
      >
        <h2 className="text-lg font-semibold text-purple-400">Change Password</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="password"
            placeholder="Current password"
            value={passwords.currentPassword}
            onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
            className="bg-[#050B14] border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
          />
          <input
            type="password"
            placeholder="New password (min 8 chars)"
            value={passwords.newPassword}
            onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
            className="bg-[#050B14] border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={passwords.confirmPassword}
            onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
            className="bg-[#050B14] border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-purple-500 focus:outline-none"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-sm font-medium text-white disabled:opacity-50"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
