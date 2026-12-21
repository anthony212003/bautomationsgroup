"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Users,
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
  Mic,
  Cpu,
  ChevronDown,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();
  const [accountsOpen, setAccountsOpen] = useState(true);
  const [socialOpen, setSocialOpen] = useState(
    pathname?.startsWith("/admin/social") || false
  );

  const linkClass = (href: string) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition ${
      pathname === href
        ? "bg-[#00E5FF]/15 text-[#00E5FF] border border-[#00E5FF]/30"
        : "text-[#F8FAFC]/75 hover:bg-white/5 hover:text-white"
    }`;

  const subLinkClass = (href: string) =>
    `flex items-center gap-2 rounded-lg px-3 py-1.5 text-[11px] font-medium transition ${
      pathname === href
        ? "bg-[#3B82F6]/20 text-[#00E5FF]"
        : "text-[#F8FAFC]/65 hover:bg-white/5 hover:text-white"
    }`;

  return (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3 text-xs">
      {/* 1. Accounts (Collapsible: Admin Accounts & Client Accounts) */}
      <div>
        <button
          type="button"
          onClick={() => setAccountsOpen(!accountsOpen)}
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-[#F8FAFC]/85 hover:bg-white/5"
        >
          <span className="flex items-center gap-2.5">
            <Users className="h-4 w-4 text-[#00E5FF]" /> Accounts
          </span>
          {accountsOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-[#F8FAFC]/50" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-[#F8FAFC]/50" />
          )}
        </button>
        {accountsOpen && (
          <div className="mt-1 ml-4 space-y-1 border-l border-white/10 pl-2">
            <Link href="/admin/accounts/admin" className={subLinkClass("/admin/accounts/admin")}>
              Admin Accounts
            </Link>
            <Link href="/admin/accounts/clients" className={subLinkClass("/admin/accounts/clients")}>
              Client Accounts
            </Link>
          </div>
        )}
      </div>

      {/* 2. CRM Pipeline */}
      <Link href="/admin/crm" className={linkClass("/admin/crm")}>
        <Briefcase className="h-4 w-4 text-[#00E5FF]" /> CRM Pipeline
      </Link>

      {/* 3. Plans & Promotions */}
      <Link href="/admin/promotions" className={linkClass("/admin/promotions")}>
        <Tag className="h-4 w-4 text-[#00E5FF]" /> Plans &amp; Promotions
      </Link>

      {/* 4. B-DocCreate & B-DocSign */}
      <Link href="/admin/contracts" className={linkClass("/admin/contracts")}>
        <FileText className="h-4 w-4 text-[#00E5FF]" /> B-DocCreate
      </Link>
      <a
        href="https://bautomationsgroup.com"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[#F8FAFC]/75 hover:bg-white/5 hover:text-white"
      >
        <span className="flex items-center gap-2.5">
          <FileSignature className="h-4 w-4 text-[#9333EA]" /> B-DocSign
        </span>
        <ExternalLink className="h-3 w-3 opacity-50" />
      </a>

      {/* 5. Workflows */}
      <Link href="/admin/workflows" className={linkClass("/admin/workflows")}>
        <Workflow className="h-4 w-4 text-[#00E5FF]" /> Workflows
      </Link>

      {/* 6. B-CalBooking */}
      <Link href="/admin/calendar" className={linkClass("/admin/calendar")}>
        <Calendar className="h-4 w-4 text-[#00E5FF]" /> B-CalBooking
      </Link>

      {/* 7. B-Forms */}
      <Link href="/admin/forms" className={linkClass("/admin/forms")}>
        <ClipboardList className="h-4 w-4 text-[#00E5FF]" /> B-Forms
      </Link>

      {/* 8. B-Mail */}
      <Link href="/admin/mail" className={linkClass("/admin/mail")}>
        <Mail className="h-4 w-4 text-[#00E5FF]" /> B-Mail
      </Link>

      {/* 9. Payment & Wallet */}
      <Link href="/admin/payments" className={linkClass("/admin/payments")}>
        <CreditCard className="h-4 w-4 text-[#00E5FF]" /> Payment &amp; Wallet
      </Link>

      {/* 10. Twilio */}
      <Link href="/admin/twilio" className={linkClass("/admin/twilio")}>
        <PhoneCall className="h-4 w-4 text-[#00E5FF]" /> Twilio
      </Link>

      {/* 11. AI Voice Systems */}
      <Link href="/admin/ai-voice" className={linkClass("/admin/ai-voice")}>
        <Mic className="h-4 w-4 text-[#00E5FF]" /> AI Voice Systems
      </Link>

      {/* 12. LLMs */}
      <Link href="/admin/llms" className={linkClass("/admin/llms")}>
        <Cpu className="h-4 w-4 text-[#00E5FF]" /> LLMs
      </Link>

      {/* 13. B-Social (Collapsible Platform Sub-Menus) */}
      <div>
        <button
          type="button"
          onClick={() => setSocialOpen(!socialOpen)}
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-[#F8FAFC]/85 hover:bg-white/5"
        >
          <span className="flex items-center gap-2.5">
            <Share2 className="h-4 w-4 text-[#00E5FF]" /> B-Social
          </span>
          {socialOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-[#F8FAFC]/50" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-[#F8FAFC]/50" />
          )}
        </button>
        {socialOpen && (
          <div className="mt-1 ml-4 space-y-1 border-l border-white/10 pl-2">
            <Link href="/admin/social" className={subLinkClass("/admin/social")}>
              All Channels Overview
            </Link>
            <Link href="/admin/social/facebook" className={subLinkClass("/admin/social/facebook")}>
              Facebook
            </Link>
            <Link href="/admin/social/instagram" className={subLinkClass("/admin/social/instagram")}>
              Instagram
            </Link>
            <Link href="/admin/social/linkedin" className={subLinkClass("/admin/social/linkedin")}>
              LinkedIn
            </Link>
            <Link href="/admin/social/x" className={subLinkClass("/admin/social/x")}>
              X (Twitter)
            </Link>
            <Link href="/admin/social/youtube" className={subLinkClass("/admin/social/youtube")}>
              YouTube
            </Link>
            <Link href="/admin/social/tiktok" className={subLinkClass("/admin/social/tiktok")}>
              TikTok
            </Link>
          </div>
        )}
      </div>

      {/* 14. Legal Policies */}
      <Link href="/admin/policies" className={linkClass("/admin/policies")}>
        <Scale className="h-4 w-4 text-[#00E5FF]" /> Legal Policies
      </Link>
    </nav>
  );
}
