"use client";

import { useState } from "react";
import Form from "next/form";
import Link from "next/link";
import { Filter } from "lucide-react";

import { SearchPicker, type PickerOption } from "@/components/admin/search-picker";
import { button, card, input, label } from "@/components/ui/styles";
import { cn } from "@/lib/utils";

export type ReportTab = "collections" | "bookings";

export function reportHref(p: { tab: ReportTab; from: string; to: string; car: string }) {
  return `/admin/reports?${new URLSearchParams(p)}`;
}

/** Date range and vehicle. Remount with a `key` when the URL changes. */
export function ReportFilters({
  tab,
  from,
  to,
  car,
  vehicles,
  presets,
}: {
  tab: ReportTab;
  from: string;
  to: string;
  car: string;
  vehicles: PickerOption[];
  presets: { label: string; from: string; to: string }[];
}) {
  const [vehicle, setVehicle] = useState(car);
  return (
    <Form action="/admin/reports" className={cn(card, "space-y-3 p-4")}>
      <input type="hidden" name="tab" value={tab} />
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => {
          const active = p.from === from && p.to === to;
          return (
            <Link
              key={p.label}
              href={reportHref({ tab, from: p.from, to: p.to, car: vehicle })}
              aria-current={active ? "true" : undefined}
              className={cn(
                "inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold ring-1 transition-colors",
                active ? "bg-blue-50 text-blue-700 ring-blue-300" : "bg-white text-slate-600 ring-slate-200 hover:bg-slate-50",
              )}
            >
              {p.label}
            </Link>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-[1fr_1fr_1.5fr_auto] md:items-end">
        <div className="min-w-0">
          <label htmlFor="from" className={label}>From</label>
          <input id="from" name="from" type="date" required defaultValue={from} className={input} />
        </div>
        <div className="min-w-0">
          <label htmlFor="to" className={label}>To</label>
          <input id="to" name="to" type="date" required defaultValue={to} className={input} />
        </div>
        <div className="col-span-2 min-w-0 md:col-span-1">
          <label htmlFor="car" className={label}>Vehicle</label>
          <SearchPicker id="car" name="car" label="Vehicle" placeholder="Choose a vehicle" searchPlaceholder="Search model, plate or type" options={vehicles} value={vehicle} onChange={setVehicle} />
        </div>
        <button type="submit" className={cn(button, "col-span-2 md:col-span-1")}>
          <Filter className="size-5" /> Apply
        </button>
      </div>
    </Form>
  );
}
