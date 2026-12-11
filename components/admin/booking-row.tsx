import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/status-badge";
import { SOURCE } from "@/lib/source";
import type { AdminBooking } from "@/lib/types";
import { fmtRange, initials, peso } from "@/lib/utils";

export function BookingRow({ b }: { b: AdminBooking }) {
  return (
    <li>
      <Link href={`/admin/bookings/${b.id}`} className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50 active:bg-slate-100">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-blue-50 text-sm font-bold text-blue-700">
          {initials(b.customer_name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-semibold text-slate-900">{b.customer_name}</span>
            <span className="money shrink-0 text-xs font-medium text-slate-400">{b.reference}</span>
          </span>
          <span className="block truncate text-xs text-slate-500">
            {b.cars?.name ?? "—"} · {b.destination_name}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
            <StatusBadge status={b.status} />
            <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-slate-100 px-2.5 text-xs font-semibold text-slate-600">
              {SOURCE[b.source]}
            </span>
            <span className="truncate text-xs text-slate-500">{fmtRange(b.start_date, b.end_date)}</span>
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="money block text-sm font-bold text-slate-900">{peso(b.downpayment_amount)}</span>
          <span className="money block text-[0.7rem] text-slate-400">of {peso(b.total_amount)}</span>
        </span>
        <ChevronRight className="size-4 shrink-0 text-slate-300" />
      </Link>
    </li>
  );
}

export const BOOKING_SELECT = "*, cars(name, plate_no, image_url, car_types(name))";
