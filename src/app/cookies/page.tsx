import Navbar from "@/components/Navbar";
import { getLegalDocument } from "@/lib/legal";
import { CookieConsent } from "@/components/CookieConsent";

export default async function CookiesPage() {
  const doc = await getLegalDocument("cookies");
  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F8FAFC]">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-20">
        <span className="font-mono text-xs uppercase text-[#00E5FF]">
          // LAST UPDATED: {doc.last_updated}
        </span>
        <h1 style={{ fontFamily: "var(--font-display)" }} className="mt-2 text-3xl font-bold">
          {doc.title}
        </h1>
        <div className="mt-8 whitespace-pre-line rounded-2xl border border-white/10 bg-[#131C31] p-8 text-sm leading-relaxed text-[#F8FAFC]/80">
          {doc.content}
        </div>
        <CookieConsent inline />
      </main>
    </div>
  );
}
