import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { CircuitBLogo } from "@/components/CircuitBLogo";
import { CreditCard, ShieldCheck, Activity, LogOut, ArrowRight } from "lucide-react";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  const isAdmin = (session.user as { role?: string }).role === "ADMIN";
  const userName = session.user.name || "Client User";
  const userEmail = session.user.email || "";
  const initials = userName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] flex flex-col md:flex-row">
      <aside className="w-full md:w-68 bg-[#131C31] border-b md:border-b-0 md:border-r border-white/10 p-5 flex flex-col justify-between">
        <div className="space-y-6">
          <Link href="/" className="flex items-center gap-3 pb-4 border-b border-white/10">
            <CircuitBLogo className="h-8 w-8" />
            <div className="leading-none">
              <span className="block text-sm font-bold tracking-[0.04em]">AUTOMATIONS</span>
              <span className="mt-1 block text-[10px] font-semibold tracking-[0.22em] text-[#00E5FF]">
                CLIENT PORTAL
              </span>
            </div>
          </Link>

          <nav className="space-y-1 text-xs font-medium">
            <Link
              href="/dashboard/plan"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#F8FAFC]/80 hover:text-[#00E5FF] hover:bg-white/5 transition"
            >
              <ShieldCheck className="h-4 w-4 text-[#00E5FF]" />
              Current Plan & Contracts
            </Link>
            <Link
              href="/dashboard/wallet"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#F8FAFC]/80 hover:text-[#00E5FF] hover:bg-white/5 transition"
            >
              <CreditCard className="h-4 w-4 text-[#00E5FF]" />
              Wallet & Billing
            </Link>
            <Link
              href="/dashboard/logs"
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[#F8FAFC]/80 hover:text-[#00E5FF] hover:bg-white/5 transition"
            >
              <Activity className="h-4 w-4 text-[#00E5FF]" />
              Activity & Retention Logs
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="flex items-center justify-between px-3 py-2.5 rounded-lg text-[#00E5FF] bg-[#0B1120] border border-[#00E5FF]/30 mt-4 transition"
              >
                <span>Admin Console</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 space-y-2">
          <Link
            href="/dashboard/account"
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B1120] p-2.5 hover:border-[#00E5FF]/50 transition"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3B82F6] to-[#9333EA] text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{userName}</p>
              <p className="truncate text-[11px] text-[#F8FAFC]/50">{userEmail}</p>
            </div>
          </Link>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-[#F8FAFC]/60 hover:text-rose-400 hover:bg-rose-500/10 transition"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </form>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
