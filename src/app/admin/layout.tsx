import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { CircuitBLogo } from "@/components/CircuitBLogo";
import AdminSidebar from "@/components/AdminSidebar";
import { LogOut } from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if ((session.user as { role?: string }).role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#131C31] flex flex-col">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            <CircuitBLogo className="h-7 w-7" />
            <div>
              <p className="text-xs font-bold leading-tight text-white">B Automations</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#00E5FF]">
                Admin Control
              </p>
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
              title="Log Out"
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </form>
        </div>

        <AdminSidebar />
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden p-6 lg:p-8">{children}</main>
    </div>
  );
}
