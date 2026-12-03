"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";

import { DestinationRow } from "@/components/admin/destination-form";
import { card } from "@/components/ui/styles";
import type { Destination } from "@/lib/types";
import { cn } from "@/lib/utils";

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/** Every place, grouped by province (nearest province first), with search. */
export function DestinationList({ destinations }: { destinations: Destination[] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const q = normalize(query);

  const provinces = useMemo(() => {
    const g = new Map<string, Destination[]>();
    for (const d of destinations) {
      if (q && !normalize(`${d.name} ${d.area}`).includes(q)) continue;
      const key = d.area || "Other";
      g.set(key, [...(g.get(key) ?? []), d]);
    }
    // Lists arrive sorted by distance, so a province's first place is its nearest.
    return [...g.entries()];
  }, [destinations, q]);

  const bookable = destinations.filter((d) => d.is_active).length;

  function toggle(area: string) {
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(area)) n.delete(area);
      else n.add(area);
      return n;
    });
  }

  return (
    <div className="space-y-3">
      <label className={cn(card, "flex h-14 items-center gap-2 px-4 focus-within:ring-4 focus-within:ring-blue-500/15")}>
        <Search className="size-5 shrink-0 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${destinations.length} places or provinces`}
          aria-label="Search destinations"
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-400"
        />
      </label>
      <p className="px-1 text-xs text-slate-500">
        {bookable} of {destinations.length} bookable. Minimum days were set from road distance; open a place to change it.
      </p>

      {provinces.length === 0 && <p className={cn(card, "px-4 py-8 text-center text-sm text-slate-500")}>No place matches &ldquo;{query}&rdquo;.</p>}

      {provinces.map(([area, list]) => {
        // While searching, show every match without extra taps.
        const expanded = Boolean(q) || open.has(area);
        const days = list.map((d) => d.min_days);
        const lo = Math.min(...days);
        const hi = Math.max(...days);
        return (
          <section key={area} className={cn(card, "overflow-hidden")}>
            <button
              type="button"
              onClick={() => toggle(area)}
              aria-expanded={expanded}
              className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-3 text-left hover:bg-slate-50"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-slate-900">{area}</span>
                <span className="block text-xs text-slate-500">
                  {list.length} {list.length === 1 ? "place" : "places"} · {lo === hi ? `${lo}` : `${lo}–${hi}`} {hi === 1 ? "day" : "days"} min
                </span>
              </span>
              <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition-transform", expanded && "rotate-180")} />
            </button>
            {expanded && (
              <ul className="divide-y divide-slate-100 border-t border-slate-100">
                {list.map((d) => (
                  <DestinationRow key={d.id} d={d} />
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
