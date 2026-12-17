import { redirect } from "next/navigation";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { CircuitBLogo } from "@/components/CircuitBLogo";
import {
  Users,
  UserPlus,
  Briefcase,
  Tag,
  FileText,
  FileSignature,
  Workflow,
  Calendar,
  PhoneCall,
  Mail,
  CreditCard,
  Share2,
  ClipboardList,
  Scale,
  ExternalLink,
  LogOut,
} from "lucide-react";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const role = (session?.user as { role?: string })?.role;
  if (!session?.user || role !== "ADMIN") {
    redirect("/login");
  }

  const navGroups = [
    {
      label: "Core & Sales",
      items: [
        { href: "/admin", label: "Admin & User Accounts", icon: Users },
        { href: "/admin/users/new", label: "Add User Manually", icon: UserPlus },
        { href: "/admin/crm", label: "CRM & Leads", icon: Briefcase },
        { href: "/admin/promotions", label: "Promotions & Plans", icon: Tag },
      ],
    },
    {
      label: "Operations & Comms",
      items: [
        { href: "/admin/contracts", label: "Contract Creation", icon: FileText },
        { href: "/admin/calendar", label: "Calendar Booking", icon: Calendar },
        { href: "/admin/forms", label: "Forms Management", icon: ClipboardList },
        { href: "/admin/payments", label: "Payment Systems", icon: CreditCard },
        { href: "/admin/twilio", label: "Twilio & AI Voice", icon: PhoneCall },
        { href: "/admin/email", label: "Email System", icon: Mail },
        { href: "/admin/social", label: "Social Media", icon: Share2 },
        { href: "/admin/legal", label: "Legal Policies", icon: Scale },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full border-b border-white/10 bg-[#131C31] p-5 lg:w-72 lg:border-b-0 lg:border-r flex flex-col justify-between">
        <div>
          <Link href="/admin" className="flex items-center gap-3 pb-5 border-b border-white/10">
            <CircuitBLogo className="h-8 w-8" />
            <div className="leading-none">
              <span
                style={{ fontFamily: "var(--font-display)" }}
                className="block text-sm font-bold tracking-[0.04em]"
              >
                AUTOMATIONS
              </span>
              <span
                style={{ fontFamily: "var(--font-display)" }}
                className="mt-1 block text-[10px] font-semibold tracking-[0.22em] text-[#00E5FF]"
              >
                ADMIN CONSOLE
              </span>
            </div>
          </Link>

          <div className="mt-5 space-y-6">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="px-3 font-mono text-[10px] uppercase tracking-wider text-[#F8FAFC]/40">
                  {group.label}
                </p>
                <nav className="mt-2 space-y-1 text-xs font-medium">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[#F8FAFC]/80 transition hover:bg-white/5 hover:text-[#00E5FF]"
                      >
                        <Icon className="h-4 w-4 text-[#00E5FF]" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            ))}

            {/* External Self-Hosted Container Links */}
            <div>
              <p className="px-3 font-mono text-[10px] uppercase tracking-wider text-[#F8FAFC]/40">
                External Containers
              </p>
              <div className="mt-2 space-y-1.5 text-xs font-medium">
                <a
                  href="https://b-n8n.us"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[#00E5FF]/20 bg-[#0B1120] px-3 py-2 text-[#00E5FF] transition hover:border-[#00E5FF]"
                >
                  <span className="flex items-center gap-2">
                    <Workflow className="h-4 w-4" />
                    n8n Workflows
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>

                <a
                  href="https://sign.bautomationsgroup.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[#9333EA]/30 bg-[#0B1120] px-3 py-2 text-[#F8FAFC] transition hover:border-[#9333EA]"
                >
                  <span className="flex items-center gap-2">
                    <FileSignature className="h-4 w-4 text-[#9333EA]" />
                    B Doc Sign (CT 104)
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-[#9333EA]" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
          className="mt-8 pt-4 border-t border-white/10"
        >
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#F8FAFC]/60 hover:bg-rose-500/10 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </form>
      </aside>

      {/* Main Workspace */}
      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}
