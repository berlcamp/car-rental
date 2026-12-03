"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, Lock } from "lucide-react";

import { createBooking, type BookState } from "@/app/actions/booking";
import { button, card, input, label, textarea } from "@/components/ui/styles";
import { cn, peso } from "@/lib/utils";

export function BookForm({
  hidden,
  downpayment,
  downPct,
  holdHours,
}: {
  hidden: Record<string, string>;
  downpayment: number;
  downPct: number;
  holdHours: number;
}) {
  const [state, action, pending] = useActionState<BookState, FormData>(createBooking, {});
  const v = state.fields ?? {};

  return (
    <form action={action} className="space-y-4">
      {Object.entries(hidden).map(([k, val]) => (
        <input key={k} type="hidden" name={k} value={val} />
      ))}

      <div className={cn(card, "space-y-4 p-4")}>
        <p className="font-semibold text-slate-900">Your details</p>
        <div>
          <label htmlFor="name" className={label}>Full name</label>
          <input id="name" name="name" autoComplete="name" required defaultValue={v.name} className={input} placeholder="Juan Dela Cruz" />
        </div>
        <div>
          <label htmlFor="phone" className={label}>Mobile number</label>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required defaultValue={v.phone} className={input} placeholder="0917 123 4567" />
          <p className="mt-1.5 text-xs text-slate-500">We&apos;ll call or text this number to confirm. You&apos;ll also use it to track your booking.</p>
        </div>
        <div>
          <label htmlFor="email" className={label}>
            Email <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" defaultValue={v.email} className={input} placeholder="you@email.com" />
        </div>
        <div>
          <label htmlFor="notes" className={label}>
            Notes <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <textarea id="notes" name="notes" rows={3} defaultValue={v.notes} className={textarea} placeholder="Pickup address, with driver, child seat…" />
        </div>
      </div>

      {state.error && (
        <div role="alert" className="flex gap-2 rounded-2xl bg-red-50 p-3 text-sm text-red-800 ring-1 ring-red-200">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{state.error}</p>
        </div>
      )}

      <div className="sticky bottom-0 -mx-4 bg-gradient-to-t from-[var(--sheet)] via-[var(--sheet)] to-transparent px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-4 md:static md:mx-0 md:p-0">
        <button type="submit" disabled={pending} className={button}>
          {pending ? <Loader2 className="size-5 animate-spin" /> : <Lock className="size-5" />}
          {pending ? "Reserving…" : `Reserve · pay ${peso(downpayment)} next`}
        </button>
        <p className="mt-2 text-center text-xs text-slate-500">
          We&apos;ll hold the car for {holdHours} {holdHours === 1 ? "hour" : "hours"} while you pay the {downPct}% downpayment.
        </p>
      </div>
    </form>
  );
}
