"use client";

import { useMemo, useState } from "react";
import Form from "next/form";
import { ArrowRight, CalendarDays, Check, ChevronDown, Clock, MapPin, Navigation, Search } from "lucide-react";

import { Sheet } from "@/components/ui/sheet";
import { button, card } from "@/components/ui/styles";
import type { Destination } from "@/lib/types";
import { cn, daysBetween, fmtDate, plural, plusDays } from "@/lib/utils";

export type TripValues = { dest?: string; from?: string; to?: string; time?: string };

export const TIMES = Array.from({ length: 27 }, (_, i) => {
  const mins = 6 * 60 + i * 30; // 6:00 AM – 7:00 PM
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  const v = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const label = `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
  return { v, label };
});

/**
 * Where and when. Origin is fixed (every trip leaves Ozamiz City); the
 * customer picks a destination, and the return date is pushed forward on its
 * own whenever a destination's minimum rental would otherwise be broken — so
 * the form never lets them build a trip the backend would refuse.
 */
export function TripForm({
  destinations,
  today,
  initial,
  compact = false,
}: {
  destinations: Destination[];
  today: string;
  initial?: TripValues;
  compact?: boolean;
}) {
  const [destId, setDestId] = useState(initial?.dest ?? "");
  const dest = destinations.find((d) => d.id === destId);
  const minDays = dest?.min_days ?? 1;

  const [from, setFrom] = useState(initial?.from && initial.from >= today ? initial.from : plusDays(today, 1));
  const [to, setTo] = useState(() => {
    const t = initial?.to;
    return t && t > from ? t : plusDays(from, minDays);
  });
  const [time, setTime] = useState(initial?.time ?? "08:00");
  const [picking, setPicking] = useState(false);

  const days = daysBetween(from, to);
  const tooShort = days < minDays;
  const valid = Boolean(dest) && days >= 1 && !tooShort;

  const [query, setQuery] = useState("");
  const groups = useMemo(() => {
    const q = normalize(query);
    const g = new Map<number, Destination[]>();
    for (const d of destinations) {
      if (q && !normalize(`${d.name} ${d.area}`).includes(q)) continue;
      g.set(d.min_days, [...(g.get(d.min_days) ?? []), d]);
    }
    return [...g.entries()].sort((a, b) => a[0] - b[0]);
  }, [destinations, query]);

  function pickDest(d: Destination) {
    setDestId(d.id);
    if (daysBetween(from, to) < d.min_days) setTo(plusDays(from, d.min_days));
    setPicking(false);
    setQuery("");
  }

  function changeFrom(v: string) {
    if (!v) return;
    setFrom(v);
    if (daysBetween(v, to) < minDays) setTo(plusDays(v, minDays));
  }

  return (
    <Form action="/cars" className={cn(card, "p-4 text-slate-900", compact ? "" : "md:p-6")}>
      <input type="hidden" name="dest" value={destId} />

      {/* Route: fixed origin → chosen destination */}
      <div className="relative rounded-2xl bg-slate-50 ring-1 ring-slate-200/70">
        <div className="flex items-center gap-3 px-4 py-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-100 text-blue-700">
            <Navigation className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">From</p>
            <p className="font-semibold">Ozamiz City</p>
          </div>
        </div>
        <div aria-hidden className="absolute left-[2.15rem] top-[3.1rem] h-5 border-l-2 border-dashed border-slate-300" />
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="flex w-full cursor-pointer items-center gap-3 rounded-b-2xl border-t border-slate-200/80 px-4 py-3 text-left transition-colors hover:bg-slate-100 active:bg-slate-200/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200"
          aria-haspopup="dialog"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-orange-100 text-orange-600">
            <MapPin className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-medium text-slate-500">To</span>
            <span className={cn("block truncate font-semibold", !dest && "text-slate-400")}>
              {dest ? dest.name : "Choose destination"}
            </span>
          </span>
          {dest && dest.min_days > 1 && (
            <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[0.7rem] font-semibold text-amber-800">
              Min {dest.min_days} days
            </span>
          )}
          <ChevronDown className="size-5 shrink-0 text-slate-400" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <DateField label="Pickup" name="from" value={from} min={today} onChange={changeFrom} />
        <DateField
          label="Return"
          name="to"
          value={to}
          min={plusDays(from, minDays)}
          onChange={(v) => v && setTo(v)}
          invalid={tooShort}
        />
      </div>

      <label className="mt-3 flex h-14 items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/15">
        <Clock className="size-5 shrink-0 text-slate-400" />
        <span className="text-sm text-slate-500">Pickup time</span>
        <select
          name="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="ml-auto cursor-pointer bg-transparent text-right text-base font-semibold outline-none"
        >
          {TIMES.map((t) => (
            <option key={t.v} value={t.v}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-3 flex min-h-6 items-center justify-between gap-2 px-1 text-sm" aria-live="polite">
        {tooShort ? (
          <p className="font-medium text-red-600">
            {dest?.name} needs at least {plural(minDays, "day")}.
          </p>
        ) : (
          <p className="text-slate-500">
            {fmtDate(from, "MMM d")} → {fmtDate(to, "MMM d")}
          </p>
        )}
        <p className="shrink-0 font-semibold text-blue-700">{plural(Math.max(days, 0), "day")}</p>
      </div>

      <button type="submit" disabled={!valid} className={cn(button, "mt-3")}>
        {dest ? "Show available cars" : "Choose a destination first"}
        {dest && <ArrowRight className="size-5" />}
      </button>

      <Sheet open={picking} onClose={() => setPicking(false)} title="Where are you going?">
        <div className="sticky top-0 z-10 bg-white px-1 pb-3">
          <label className="flex h-12 items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 focus-within:border-blue-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-500/15">
            <Search className="size-5 shrink-0 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city, town or province"
              aria-label="Search destinations"
              className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
            />
          </label>
          <p className="px-1 pt-2 text-xs text-slate-500">All trips start from Ozamiz City. Farther places need more rental days.</p>
        </div>
        {groups.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-slate-500">
            No place matches &ldquo;{query}&rdquo;. Try the town or province name.
          </p>
        )}
        {groups.map(([min, list]) => (
          <div key={min} className="pb-3">
            <p className="px-2 pb-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              {min === 1 ? "Nearby · 1 day minimum" : `${min} days minimum`}
            </p>
            <ul className="space-y-1">
              {list.map((d) => {
                const selected = d.id === destId;
                return (
                  <li key={d.id}>
                    <button
                      type="button"
                      onClick={() => pickDest(d)}
                      className={cn(
                        "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200",
                        selected ? "bg-blue-50 ring-1 ring-blue-200" : "hover:bg-slate-50 active:bg-slate-100",
                      )}
                    >
                      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl", selected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500")}>
                        {selected ? <Check className="size-5" /> : <MapPin className="size-5" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-slate-900">{d.name}</span>
                        {d.area && <span className="block truncate text-xs text-slate-500">{d.area}</span>}
                      </span>
                      {d.min_days > 1 && (
                        <span className="shrink-0 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200">
                          {d.min_days}+ days
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </Sheet>
    </Form>
  );
}

/** Lowercase and accent-free, so "pinan" finds "Piñan". */
function normalize(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

function DateField({
  label,
  name,
  value,
  min,
  onChange,
  invalid,
}: {
  label: string;
  name: string;
  value: string;
  min: string;
  onChange: (v: string) => void;
  invalid?: boolean;
}) {
  return (
    <label
      className={cn(
        "relative block rounded-2xl border bg-white px-4 pb-2 pt-2 focus-within:ring-4",
        invalid ? "border-red-400 focus-within:ring-red-500/15" : "border-slate-200 focus-within:border-blue-500 focus-within:ring-blue-500/15",
      )}
    >
      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <CalendarDays className="size-3.5" />
        {label}
      </span>
      <input
        type="date"
        name={name}
        value={value}
        min={min}
        required
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        className="mt-0.5 w-full cursor-pointer bg-transparent text-[0.95rem] font-semibold text-slate-900 outline-none"
      />
    </label>
  );
}
