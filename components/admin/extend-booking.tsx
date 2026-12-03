"use client";

import { useActionState, useState } from "react";
import { CalendarPlus, Loader2 } from "lucide-react";

import { extendBooking, type FormState } from "@/app/actions/admin";
import { useFormToast } from "@/components/admin/use-form-toast";
import { Sheet } from "@/components/ui/sheet";
import { button, input, outlineButton } from "@/components/ui/styles";
import { cn, daysBetween, fmtDate, peso, plural, plusDays } from "@/lib/utils";

/**
 * "Extend rental" for a confirmed booking: pick a later return date, see the
 * extra cost and new balance, save. `latestEnd` is the day this car's next
 * booking picks it up (if any), so the picker can't run into it.
 */
export function ExtendBooking({
  id,
  startDate,
  endDate,
  dailyRate,
  downpayment,
  latestEnd,
}: {
  id: string;
  startDate: string;
  endDate: string;
  dailyRate: number;
  downpayment: number;
  latestEnd: string | null;
}) {
  const [open, setOpen] = useState(false);
  const firstOption = plusDays(endDate, 1);
  const blocked = latestEnd !== null && latestEnd < firstOption;
  const [newEnd, setNewEnd] = useState(firstOption);
  const [state, action, pending] = useActionState<FormState, FormData>(async (p, f) => {
    const r = await extendBooking(p, f);
    if (r.ok) setOpen(false);
    return r;
  }, {});
  useFormToast(state, "Rental extended");

  const extraDays = Math.max(daysBetween(endDate, newEnd), 0);
  const days = daysBetween(startDate, newEnd);
  const total = dailyRate * days;
  const valid = extraDays > 0 && (latestEnd === null || newEnd <= latestEnd) && days <= 60;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setNewEnd(firstOption);
          setOpen(true);
        }}
        disabled={blocked}
        className={cn(outlineButton, "h-12 w-full")}
      >
        <CalendarPlus className="size-4" />
        {blocked ? "Can't extend · car is booked right after" : "Extend rental"}
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Extend rental">
        <form action={action} className="space-y-4 px-2 pb-2">
          <input type="hidden" name="id" value={id} />
          <p className="text-sm text-slate-600">
            Currently returning <span className="font-semibold text-slate-900">{fmtDate(endDate, "EEE, MMM d")}</span>.
            {latestEnd && (
              <> This car is next booked from <span className="font-semibold text-slate-900">{fmtDate(latestEnd, "MMM d")}</span>, so the latest return is that day.</>
            )}
          </p>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">New return date</span>
            <input
              type="date"
              name="end_date"
              required
              value={newEnd}
              min={firstOption}
              max={latestEnd ?? plusDays(startDate, 60)}
              onChange={(e) => e.target.value && setNewEnd(e.target.value)}
              className={input}
            />
          </label>

          <div className="flex gap-2">
            {[1, 2, 3, 7].map((n) => {
              const d = plusDays(endDate, n);
              const ok = latestEnd === null || d <= latestEnd;
              return (
                <button
                  key={n}
                  type="button"
                  disabled={!ok}
                  onClick={() => setNewEnd(d)}
                  className={cn(
                    "h-10 flex-1 cursor-pointer rounded-xl text-sm font-semibold ring-1 transition-colors disabled:cursor-not-allowed disabled:opacity-35",
                    newEnd === d ? "bg-blue-600 text-white ring-blue-600" : "bg-white text-slate-700 ring-slate-200 hover:bg-slate-50",
                  )}
                >
                  +{n} {n === 1 ? "day" : "days"}
                </button>
              );
            })}
          </div>

          <dl className="space-y-1.5 rounded-2xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200/70">
            <div className="flex justify-between">
              <dt className="text-slate-500">Extra</dt>
              <dd className="money font-semibold">
                {plural(extraDays, "day")} · +{peso(dailyRate * extraDays)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">{peso(dailyRate)} × {plural(days, "day")}</dt>
              <dd className="money font-semibold">{peso(total)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Downpayment (already paid)</dt>
              <dd className="money font-semibold">{peso(downpayment)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-1.5">
              <dt className="font-semibold">New balance on pickup</dt>
              <dd className="money font-bold">{peso(total - downpayment)}</dd>
            </div>
          </dl>

          <button type="submit" disabled={pending || !valid} className={button}>
            {pending && <Loader2 className="size-5 animate-spin" />}
            Extend to {fmtDate(newEnd, "MMM d")}
          </button>
        </form>
      </Sheet>
    </>
  );
}
