"use client";

import { useState, useEffect } from "react";

export function CookieConsent({ inline = false }: { inline?: boolean }) {
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    setSaved(localStorage.getItem("bag_cookie_consent"));
  }, []);

  function update(choice: string) {
    localStorage.setItem("bag_cookie_consent", choice);
    setSaved(choice);
  }

  if (!inline && saved) return null;

  return (
    <div
      className={
        inline
          ? "mt-8 rounded-2xl border border-white/10 bg-[#131C31] p-6"
          : "fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-3xl rounded-2xl border border-[#00E5FF]/30 bg-[#131C31]/95 p-5 shadow-2xl backdrop-blur-md"
      }
    >
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-[#F8FAFC]">
            Cookie Preferences {saved ? `(Current: ${saved})` : ""}
          </p>
          <p className="mt-1 text-xs text-[#F8FAFC]/70">
            We use essential session cookies for portal authentication and optional analytics cookies.
          </p>
        </div>
        <div className="flex shrink-0 gap-2.5">
          <button
            type="button"
            onClick={() => update("accepted")}
            className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2563EB]"
          >
            Accept All
          </button>
          <button
            type="button"
            onClick={() => update("essential_only")}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-4 py-2 text-xs font-semibold text-[#F8FAFC] hover:border-[#00E5FF]"
          >
            Essential Only
          </button>
        </div>
      </div>
    </div>
  );
}
