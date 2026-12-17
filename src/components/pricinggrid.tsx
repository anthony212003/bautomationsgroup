
"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Tag, Sparkles, ArrowRight } from "lucide-react";

export interface PlanTier {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  featured?: boolean;
  features: string[];
}

export default function PricingGrid({ plans }: { plans: PlanTier[] }) {
  const [annual, setAnnual] = useState(false);
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountPercent: number;
    applicableTier: string;
  } | null>(null);
  const [promoError, setPromoError] = useState("");
  const [loadingPromo, setLoadingPromo] = useState(false);

  async function handleApplyPromo(e: React.FormEvent) {
    e.preventDefault();
    setPromoError("");
    setLoadingPromo(true);

    try {
      const res = await fetch("/api/promotions/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedPromo(null);
        setPromoError(data.message || "Invalid promo code.");
      } else {
        setAppliedPromo(data);
      }
    } catch {
      setPromoError("Unable to verify promo code.");
    } finally {
      setLoadingPromo(false);
    }
  }

  function calculatePrice(plan: PlanTier) {
    let base = annual ? Math.round(plan.monthlyPrice * 0.85) : plan.monthlyPrice;
    if (
      appliedPromo &&
      (appliedPromo.applicableTier === "ALL" ||
        appliedPromo.applicableTier.toLowerCase() === plan.slug.toLowerCase())
    ) {
      base = Math.round(base * (1 - appliedPromo.discountPercent / 100));
    }
    return base;
  }

  return (
    <div>
      {/* Billing Toggle & Promo Code Bar */}
      <div className="mb-12 flex flex-col items-center justify-between gap-6 rounded-2xl border border-white/10 bg-[#131C31] p-5 md:flex-row">
        {/* Monthly / Annual Switch */}
        <div className="flex items-center gap-3">
          <span className={`text-sm ${!annual ? "font-semibold text-[#F8FAFC]" : "text-[#F8FAFC]/60"}`}>
            Monthly
          </span>
          <button
            type="button"
            onClick={() => setAnnual(!annual)}
            className="relative h-7 w-14 rounded-full bg-[#0B1120] p-1 transition"
            aria-label="Toggle Annual Billing"
          >
            <span
              className={`block h-5 w-5 rounded-full bg-[#00E5FF] transition-transform ${
                annual ? "translate-x-7" : "translate-x-0"
              }`}
            />
          </button>
          <span className={`text-sm ${annual ? "font-semibold text-[#F8FAFC]" : "text-[#F8FAFC]/60"}`}>
            Annual <span className="ml-1 rounded bg-[#00E5FF]/15 px-2 py-0.5 text-xs text-[#00E5FF]">Save 15%</span>
          </span>
        </div>

        {/* Promo Code Form */}
        <form onSubmit={handleApplyPromo} className="flex w-full max-w-sm items-center gap-2">
          <div className="relative flex-1">
            <Tag className="absolute left-3 top-2.5 h-4 w-4 text-[#00E5FF]" />
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Promo code (e.g. LAUNCH20)"
              style={{ fontFamily: "var(--font-mono)" }}
              className="w-full rounded-lg border border-white/15 bg-[#0B1120] py-2 pl-9 pr-3 text-xs uppercase text-[#F8FAFC] placeholder:text-[#F8FAFC]/40 focus:border-[#00E5FF] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loadingPromo}
            className="rounded-lg bg-[#3B82F6] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#2563EB] disabled:opacity-50"
          >
            {loadingPromo ? "..." : "Apply"}
          </button>
        </form>
      </div>

      {promoError && (
        <p className="mb-6 text-center text-sm text-rose-400">{promoError}</p>
      )}
      {appliedPromo && (
        <p className="mb-6 text-center text-sm text-[#00E5FF]">
          Promo <span className="font-mono font-bold">{appliedPromo.code}</span> applied ({appliedPromo.discountPercent}% off)!
        </p>
      )}

      {/* 3-Tier Cards */}
      <div className="grid gap-8 lg:grid-cols-3">
        {plans.map((plan) => {
          const finalPrice = calculatePrice(plan);
          const hasDiscount = finalPrice < plan.monthlyPrice;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-2xl border p-8 transition ${
                plan.featured
                  ? "border-[#00E5FF] bg-[#131C31] shadow-xl shadow-[#00E5FF]/10"
                  : "border-white/10 bg-[#131C31]/80 hover:border-white/25"
              }`}
            >
              {plan.featured && (
                <div className="brand-gradient-bg absolute -top-3.5 right-6 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold text-[#0B1120]">
                  <Sparkles className="h-3 w-3" />
                  MOST POPULAR
                </div>
              )}

              <div>
                <h3
                  style={{ fontFamily: "var(--font-display)" }}
                  className="text-xl font-bold text-[#F8FAFC]"
                >
                  {plan.name}
                </h3>
                <p className="mt-1 text-sm text-[#F8FAFC]/65">{plan.tagline}</p>

                <div className="mt-6 flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[#F8FAFC]">
                    ${finalPrice.toLocaleString()}
                  </span>
                  <span className="text-sm text-[#F8FAFC]/60">/month</span>
                  {hasDiscount && (
                    <span className="ml-2 text-sm text-[#F8FAFC]/40 line-through">
                      ${plan.monthlyPrice.toLocaleString()}
                    </span>
                  )}
                </div>

                <ul className="mt-8 space-y-3.5 text-sm text-[#F8FAFC]/85">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00E5FF]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <Link
                  href={`/signup?plan=${plan.slug}${
                    appliedPromo ? `&promo=${appliedPromo.code}` : ""
                  }${annual ? "&billing=annual" : ""}`}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition ${
                    plan.featured
                      ? "bg-[#3B82F6] text-white shadow-lg shadow-[#3B82F6]/30 hover:bg-[#2563EB]"
                      : "border border-white/15 bg-[#0B1120] text-[#F8FAFC] hover:border-[#00E5FF]/50 hover:text-[#00E5FF]"
                  }`}
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
