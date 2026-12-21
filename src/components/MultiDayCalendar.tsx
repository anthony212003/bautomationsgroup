"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface CalendarEventItem {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  time?: string;
  status: "AVAILABLE" | "BOOKED" | "SCHEDULED" | "PUBLISHED";
  subtitle?: string;
}

export default function MultiDayCalendar({
  events,
  onSelectEvent,
}: {
  events: CalendarEventItem[];
  onSelectEvent?: (ev: CalendarEventItem) => void;
}) {
  const [rangeDays, setRangeDays] = useState<3 | 7 | 14 | 30>(7);
  const [startOffset, setStartOffset] = useState(0);

  const days = Array.from({ length: rangeDays }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + startOffset + idx);
    const iso = d.toISOString().split("T")[0];
    return {
      iso,
      weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    };
  });

  const badgeStyle = (status: CalendarEventItem["status"]) => {
    if (status === "AVAILABLE") {
      return "border-emerald-400/40 bg-emerald-500/15 text-emerald-300";
    }
    if (status === "BOOKED" || status === "SCHEDULED") {
      return "border-amber-400/40 bg-amber-500/15 text-amber-300";
    }
    return "border-[#00E5FF]/40 bg-[#00E5FF]/15 text-[#00E5FF]";
  };

  return (
    <div className="space-y-4 rounded-2xl border border-white/10 bg-[#131C31] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStartOffset((o) => o - rangeDays)}
            className="rounded-lg border border-white/15 bg-[#0B1120] p-1.5 text-white hover:border-[#00E5FF]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setStartOffset(0)}
            className="rounded-lg border border-white/15 bg-[#0B1120] px-3 py-1.5 text-xs font-semibold text-white hover:border-[#00E5FF]"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => setStartOffset((o) => o + rangeDays)}
            className="rounded-lg border border-white/15 bg-[#0B1120] p-1.5 text-white hover:border-[#00E5FF]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <span className="ml-2 font-mono text-xs text-[#F8FAFC]/70">
            {days[0]?.label} — {days[days.length - 1]?.label}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Available
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Taken / Scheduled
            </span>
          </div>

          <div className="inline-flex rounded-lg border border-white/15 bg-[#0B1120] p-1 text-xs">
            {([3, 7, 14, 30] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setRangeDays(d)}
                className={`rounded-md px-2.5 py-1 font-mono font-semibold transition ${
                  rangeDays === d ? "bg-[#3B82F6] text-white" : "text-[#F8FAFC]/65 hover:text-white"
                }`}
              >
                {d}D
              </button>
            ))}
          </div>
        </div>
      </div>

      <div
        className={`grid gap-2.5 ${
          rangeDays === 3
            ? "grid-cols-1 sm:grid-cols-3"
            : rangeDays === 7
            ? "grid-cols-2 sm:grid-cols-4 lg:grid-cols-7"
            : "grid-cols-2 sm:grid-cols-4 lg:grid-cols-7"
        }`}
      >
        {days.map((day) => {
          const dayEvents = events.filter((e) => e.date === day.iso);
          return (
            <div
              key={day.iso}
              className="min-h-[125px] rounded-xl border border-white/10 bg-[#0B1120] p-2.5 flex flex-col"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-1.5 text-[11px]">
                <span className="font-mono uppercase text-[#00E5FF]">{day.weekday}</span>
                <span className="font-semibold text-white">{day.label}</span>
              </div>

              <div className="mt-2 space-y-1.5 flex-1">
                {dayEvents.length === 0 ? (
                  <p className="text-[10px] text-[#F8FAFC]/25">—</p>
                ) : (
                  dayEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onSelectEvent?.(ev)}
                      className={`w-full rounded-lg border px-2 py-1.5 text-left text-[11px] transition hover:opacity-90 ${badgeStyle(
                        ev.status
                      )}`}
                    >
                      <p className="font-mono text-[10px] font-bold">{ev.time || ev.status}</p>
                      <p className="truncate font-medium">{ev.title}</p>
                      {ev.subtitle && <p className="truncate text-[10px] opacity-80">{ev.subtitle}</p>}
                    </button>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
