import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";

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

  return (
    <div className="min-h-screen bg-[#050B14] text-slate-100 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-[#0B1426] border-b md:border-b-0 md:border-r border-slate-800 p-5 flex flex-col justify-between">
        <div className="space-y-6">
          <div>
            <Link href="/" className="text-lg font-bold tracking-tight text-white">
              B Automations <span className="text-cyan-400">Portal</span>
            </Link>
            <p className="text-xs text-slate-400 mt-1 truncate">{session.user.email}</p>
          </div>

          <nav className="space-y-1 text-sm">
            <Link
              href="/dashboard/account"
              className="block px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
            >
              Account & Security
            </Link>
            <Link
              href="/dashboard/plan"
              className="block px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
            >
              Current Plan & Contracts
            </Link>
            <Link
              href="/dashboard/wallet"
              className="block px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition"
            >
              Wallet & Billing
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="block px-3 py-2 rounded-lg text-cyan-400 hover:bg-cyan-950/40 border border-cyan-500/20 mt-4 transition"
              >
                Admin Console →
              </Link>
            )}
          </nav>
        </div>

        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
          className="pt-6 border-t border-slate-800"
        >
          <button
            type="submit"
            className="w-full text-left px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-red-400 hover:bg-red-950/30 transition"
          >
            Sign Out
          </button>
        </form>
      </aside>

      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
