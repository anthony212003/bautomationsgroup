import Link from "next/link";
import Navbar from "@/components/Navbar";
import { CircuitBLogo } from "@/components/CircuitBLogo";
import { CircuitBackground } from "@/components/CircuitBackground";
import { Bot, GitBranch, PhoneCall, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10 py-24 lg:py-32">
        <CircuitBackground />
        <div className="relative mx-auto max-w-5xl px-6 text-center">
          {/* Status Pill */}
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#00E5FF]/30 bg-[#131C31] px-4 py-1.5 text-xs font-medium text-[#00E5FF]">
            <Sparkles className="h-3.5 w-3.5" />
            <span style={{ fontFamily: "var(--font-mono)" }}>
              ENTERPRISE AI & WORKFLOW INFRASTRUCTURE
            </span>
          </div>

          {/* Center Lockup */}
          <div className="mb-6 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <CircuitBLogo className="h-16 w-16 sm:h-20 sm:w-20" />
            <div className="text-center sm:text-left">
              <h1
                style={{ fontFamily: "var(--font-display)" }}
                className="text-4xl font-bold tracking-[0.04em] text-[#F8FAFC] sm:text-6xl"
              >
                AUTOMATIONS
              </h1>
              <p
                style={{ fontFamily: "var(--font-display)" }}
                className="mt-1 text-lg font-semibold tracking-[0.28em] text-[#00E5FF] sm:text-xl"
              >
                GROUP
              </p>
            </div>
          </div>

          {/* Gradient Divider */}
          <div className="mx-auto my-6 h-[2px] w-64 brand-gradient-bg rounded-full" />

          {/* Official Tagline & Core Value Prop */}
          <p
            style={{ fontFamily: "var(--font-display)" }}
            className="text-xl font-semibold tracking-wide text-[#F8FAFC] sm:text-2xl"
          >
            Intelligent Workflows. Effortless Scale.
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#F8FAFC]/75 sm:text-lg">
            Custom AI agents, CRM pipelines, and enterprise workflow automations
            engineered to eliminate repetitive busywork and accelerate operational growth.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-lg bg-[#3B82F6] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#3B82F6]/30 transition hover:bg-[#2563EB]"
            >
              Explore Automation Plans
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact-sales"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#131C31] px-7 py-3.5 text-sm font-semibold text-[#F8FAFC] transition hover:border-[#00E5FF]/50 hover:text-[#00E5FF]"
            >
              Book an Automation Audit
            </Link>
          </div>
        </div>
      </section>

      {/* Core Solutions Grid */}
      <section id="solutions" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-14 text-center">
          <span
            style={{ fontFamily: "var(--font-mono)" }}
            className="text-xs uppercase tracking-widest text-[#00E5FF]"
          >
            // CORE ARCHITECTURE
          </span>
          <h2
            style={{ fontFamily: "var(--font-display)" }}
            className="mt-2 text-3xl font-bold text-[#F8FAFC]"
          >
            Engineered to Replace Manual Bottlenecks
          </h2>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#131C31] p-7 transition hover:border-[#00E5FF]/40">
            <div className="mb-4 inline-flex rounded-xl bg-[#00E5FF]/10 p-3 text-[#00E5FF]">
              <Bot className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-[#F8FAFC]">Custom AI Agents</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F8FAFC]/70">
              Autonomous support, lead qualification, and internal ops agents trained on your business knowledge base.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#131C31] p-7 transition hover:border-[#3B82F6]/40">
            <div className="mb-4 inline-flex rounded-xl bg-[#3B82F6]/10 p-3 text-[#3B82F6]">
              <GitBranch className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-[#F8FAFC]">n8n Enterprise Workflows</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F8FAFC]/70">
              Self-hosted, zero-latency integrations connecting your CRM, billing, email, and document signing pipelines.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#131C31] p-7 transition hover:border-[#9333EA]/40">
            <div className="mb-4 inline-flex rounded-xl bg-[#9333EA]/10 p-3 text-[#9333EA]">
              <PhoneCall className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-[#F8FAFC]">AI Voice & Twilio Systems</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#F8FAFC]/70">
              24/7 inbound/outbound AI voice receptionists and automated SMS dispatch synced straight to your calendar.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0B1120] py-12 text-sm text-[#F8FAFC]/60">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
          <div className="flex items-center gap-3">
            <CircuitBLogo className="h-7 w-7" />
            <span className="font-semibold text-[#F8FAFC]">B Automations Group</span>
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/pricing" className="hover:text-[#00E5FF]">Pricing</Link>
            <Link href="/contact-sales" className="hover:text-[#00E5FF]">Contact Sales</Link>
            <Link href="/terms" className="hover:text-[#00E5FF]">Terms & Conditions</Link>
            <Link href="/privacy" className="hover:text-[#00E5FF]">Privacy Policy</Link>
            <Link href="/cookies" className="hover:text-[#00E5FF]">Cookie Policy</Link>
          </div>
          <p style={{ fontFamily: "var(--font-mono)" }} className="text-xs">
            © {new Date().getFullYear()} bautomationsgroup.com
          </p>
        </div>
      </footer>
    </div>
  );
}

