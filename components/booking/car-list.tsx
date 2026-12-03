"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Fuel, Settings2, Users } from "lucide-react";

import { CarArt } from "@/components/ui/car-art";
import { card } from "@/components/ui/styles";
import type { AvailableCar } from "@/lib/types";
import { cn, peso } from "@/lib/utils";

export function CarList({
  cars,
  days,
  downPct,
  query,
}: {
  cars: AvailableCar[];
  days: number;
  downPct: number;
  query: string;
}) {
  const types = useMemo(() => [...new Set(cars.map((c) => c.car_type))], [cars]);
  const [type, setType] = useState<string | null>(null);
  const shown = type ? cars.filter((c) => c.car_type === type) : cars;

  return (
    <>
      {types.length > 1 && (
        <div role="tablist" aria-label="Car type" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {[null, ...types].map((t) => {
            const active = t === type;
            const count = t ? cars.filter((c) => c.car_type === t).length : cars.length;
            return (
              <button
                key={t ?? "all"}
                role="tab"
                aria-selected={active}
                onClick={() => setType(t)}
                className={cn(
                  "inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200",
                  active ? "cta-gradient text-white shadow-md shadow-blue-900/20" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
                )}
              >
                {t ?? "All"}
                <span className={cn("text-xs", active ? "text-blue-100" : "text-slate-400")}>{count}</span>
              </button>
            );
          })}
        </div>
      )}

      <ul className="grid gap-4 md:grid-cols-2">
        {shown.map((c, i) => {
          const total = Number(c.daily_rate) * days;
          const down = Math.round(total * downPct) / 100;
          return (
            <li key={c.id}>
              <Link
                href={`/book?${query}&car=${c.id}`}
                className={cn(card, "group block overflow-hidden transition-transform duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200")}
              >
                <div className="relative">
                  <CarArt type={c.car_type} imageUrl={c.image_url} name={c.name} className="aspect-[16/9]" priority={i < 2} />
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
                    {c.car_type}
                  </span>
                  <span className="absolute right-3 top-3 rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
                    Available
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[1.05rem] font-bold text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.year ?? ""}</p>
                    </div>
                    <p className="shrink-0 text-right">
                      <span className="money text-lg font-bold text-blue-700">{peso(c.daily_rate)}</span>
                      <span className="block text-xs text-slate-500">per day</span>
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                    <Spec icon={Users}>{c.seats} seats</Spec>
                    <Spec icon={Settings2} className="capitalize">{c.transmission}</Spec>
                    <Spec icon={Fuel} className="capitalize">{c.fuel}</Spec>
                  </div>
                  <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-100">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500">
                        Total for {days} {days === 1 ? "day" : "days"}
                      </p>
                      <p className="money font-bold text-slate-900">{peso(total)}</p>
                    </div>
                    <div className="min-w-0 flex-1 border-l border-slate-200 pl-3">
                      <p className="text-xs text-slate-500">{downPct}% to reserve</p>
                      <p className="money font-bold text-emerald-700">{peso(down)}</p>
                    </div>
                    <span className="cta-gradient grid size-11 shrink-0 place-items-center rounded-xl text-white shadow-md shadow-blue-900/20 transition-transform group-hover:translate-x-0.5">
                      <ChevronRight className="size-5" />
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Spec({ icon: Icon, children, className }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex h-7 items-center gap-1.5 rounded-full bg-slate-100 px-2.5", className)}>
      <Icon className="size-3.5 text-slate-400" />
      {children}
    </span>
  );
}
