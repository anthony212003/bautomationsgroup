import Link from "next/link";
import { Share2, ArrowRight } from "lucide-react";

const CHANNELS = [
  { name: "Facebook", href: "/admin/social/facebook", desc: "Meta Graph API, Pages & Group scheduling" },
  { name: "Instagram", href: "/admin/social/instagram", desc: "Reels, Carousels & IG Business SDK" },
  { name: "LinkedIn", href: "/admin/social/linkedin", desc: "B2B Thought Leadership & Company Page API" },
  { name: "X (Twitter)", href: "/admin/social/x", desc: "Threads, X API v2 & Real-time Engagements" },
  { name: "YouTube", href: "/admin/social/youtube", desc: "YouTube Data API v3, Shorts & Video Calendar" },
  { name: "TikTok", href: "/admin/social/tiktok", desc: "TikTok Content Posting SDK & Short-Form Queue" },
];

export default function BSocialHubPage() {
  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs uppercase text-[#00E5FF]">// OMNICHANNEL PUBLISHING</span>
        <h1 className="mt-1 text-2xl font-bold">B-Social Hub</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CHANNELS.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group rounded-2xl border border-white/10 bg-[#131C31] p-5 transition hover:border-[#00E5FF]"
          >
            <div className="flex items-center justify-between">
              <Share2 className="h-5 w-5 text-[#00E5FF]" />
              <ArrowRight className="h-4 w-4 text-[#F8FAFC]/40 transition group-hover:translate-x-1 group-hover:text-[#00E5FF]" />
            </div>
            <h2 className="mt-3 text-lg font-bold text-white">{c.name}</h2>
            <p className="mt-1 text-xs text-[#F8FAFC]/65">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
