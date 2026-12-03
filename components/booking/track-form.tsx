"use client";

import { useActionState } from "react";
import Link from "next/link";
import { AlertCircle, CarFront, ChevronRight, Loader2, Search } from "lucide-react";
import { trackBooking, type TrackState } from "@/app/actions/booking";
import { StatusBadge } from "@/components/ui/status-badge";
import { button, card, input, label } from "@/components/ui/styles";
import { cn, fmtDate } from "@/lib/utils";

export function TrackForm() {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackBooking, {});
  return (
    <div className="space-y-4">
      <form action={action} className={cn(card, "space-y-4 p-4")}>
        <div>
          <label htmlFor="query" className={label}>Booking reference or mobile number</label>
          <input
            id="query"
            name="query"
            required
            defaultValue={state.query}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className={input}
            placeholder="OZR-7K2M9Q or 0917 123 4567"
          />
          <p className="mt-2 px-1 text-xs text-slate-500">
            Your reference is in your booking confirmation. No reference? Use the mobile number you booked with.
          </p>
        </div>
        {state.error && (
          <div role="alert" className="flex gap-2 rounded-2xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <p>{state.error}</p>
          </div>
        )}
        <button type="submit" disabled={pending} className={button}>
          {pending ? <Loader2 className="size-5 animate-spin" /> : <Search className="size-5" />}
          Find my booking
        </button>
      </form>

      {state.matches && state.matches.length > 0 && (
        <section aria-live="polite" className="space-y-2">
          <p className="px-1 text-sm text-slate-500">
            <span className="font-semibold text-slate-900">{state.matches.length} bookings</span> for {state.phone}. Tap one to open it.
          </p>
          <ul className={cn(card, "divide-y divide-slate-100 overflow-hidden")}>
            {state.matches.map((m) => (
              <li key={m.reference}>
                <Link
                  href={`/booking/${m.reference}?t=${m.token}`}
                  className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50 active:bg-slate-100"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                    <CarFront className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="money font-semibold tracking-wide text-slate-900">{m.reference}</span>
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {m.car} · {fmtDate(m.start_date, "MMM d")} – {fmtDate(m.end_date, "MMM d, yyyy")}
                    </span>
                  </span>
                  <StatusBadge status={m.status} />
                  <ChevronRight className="size-4 shrink-0 text-slate-300" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
