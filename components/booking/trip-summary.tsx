import Link from "next/link";
import { ArrowRight, Pencil } from "lucide-react";
import { fmtDate, fmtTime, plural } from "@/lib/utils";

/** The glassy trip card on the blue hero: route, dates, length. */
export function TripSummary({
  destination,
  from,
  to,
  time,
  days,
  editHref,
}: {
  destination: string;
  from: string;
  to: string;
  time?: string | null;
  days: number;
  editHref?: string;
}) {
  return (
    <div className="rounded-3xl bg-white/10 p-4 ring-1 ring-white/20 backdrop-blur-sm md:p-5">
      <div className="flex items-center gap-2 text-[0.95rem] font-semibold">
        <span className="truncate">Ozamiz City</span>
        <ArrowRight className="size-4 shrink-0 text-blue-200" />
        <span className="truncate">{destination}</span>
        {editHref && (
          <Link
            href={editHref}
            className="ml-auto inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white/15 px-3 text-xs font-semibold ring-1 ring-white/25 hover:bg-white/25"
          >
            <Pencil className="size-3.5" /> Edit
          </Link>
        )}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
        <div>
          <p className="text-[0.7rem] font-medium uppercase tracking-wide text-blue-200">Pickup</p>
          <p className="font-semibold">{fmtDate(from, "MMM d")}</p>
          {time && <p className="text-xs text-blue-100">{fmtTime(time)}</p>}
        </div>
        <div>
          <p className="text-[0.7rem] font-medium uppercase tracking-wide text-blue-200">Return</p>
          <p className="font-semibold">{fmtDate(to, "MMM d")}</p>
          <p className="text-xs text-blue-100">{fmtDate(to, "EEE")}</p>
        </div>
        <div className="text-right">
          <p className="text-[0.7rem] font-medium uppercase tracking-wide text-blue-200">Length</p>
          <p className="text-lg font-bold leading-tight">{plural(days, "day")}</p>
        </div>
      </div>
    </div>
  );
}
