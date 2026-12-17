import Link from "next/link";
import { CircuitBLogo } from "./CircuitBLogo";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B1120]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <CircuitBLogo className="h-9 w-9" />
          <div className="leading-none">
            <span className="block text-sm font-bold tracking-[0.04em] text-[#F8FAFC]">AUTOMATIONS</span>
            <span className="mt-1 block text-[10px] font-semibold tracking-[0.28em] text-[#00E5FF]">GROUP</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-xs font-medium text-[#F8FAFC]/80 md:flex">
          <Link href="/" className="hover:text-[#00E5FF]">Solutions</Link>
          <Link href="/pricing" className="hover:text-[#00E5FF]">Pricing</Link>
          <Link href="/book" className="hover:text-[#00E5FF]">Book Audit</Link>
          <Link href="/contact-sales" className="hover:text-[#00E5FF]">Contact Sales</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/login" className="rounded-lg border border-white/15 px-3.5 py-2 text-xs font-semibold hover:border-[#00E5FF]">
            Client Login
          </Link>
          <Link href="/pricing" className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]">
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
