"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CircuitBLogo } from "@/components/CircuitBLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setLoading(false);
      setError("Invalid email or password.");
      return;
    }

    try {
      const profileRes = await fetch("/api/user/profile");
      const profileData = await profileRes.json();
      const role = profileData?.user?.role;
      router.push(role === "ADMIN" ? "/admin" : "/dashboard/account");
    } catch {
      router.push("/dashboard/account");
    }
    router.refresh();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B1120] px-6 text-[#F8FAFC]">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#131C31] p-8 shadow-2xl">
        <Link href="/" className="flex items-center gap-3">
          <CircuitBLogo className="h-9 w-9" />
          <span className="text-sm font-bold tracking-wider uppercase">B Automations Group</span>
        </Link>

        <h1 className="mt-6 text-2xl font-bold">Portal Sign In</h1>
        <p className="mt-1 text-sm text-[#F8FAFC]/65">Access your automation dashboard and workflows.</p>

        {error && (
          <div className="mt-4 rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-4 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#F8FAFC]/70">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#0B1120] px-4 py-2.5 text-sm text-[#F8FAFC] focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#3B82F6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2563EB] disabled:opacity-50"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
