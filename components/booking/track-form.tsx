"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, Search } from "lucide-react";
import { trackBooking, type TrackState } from "@/app/actions/booking";
import { button, card, input, label } from "@/components/ui/styles";
import { cn } from "@/lib/utils";

export function TrackForm() {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackBooking, {});
  return (
    <form action={action} className={cn(card, "space-y-4 p-4")}>
      <div>
        <label htmlFor="reference" className={label}>Booking reference</label>
        <input
          id="reference"
          name="reference"
          required
          defaultValue={state.reference}
          autoCapitalize="characters"
          autoComplete="off"
          className={cn(input, "money uppercase tracking-wider")}
          placeholder="OZR-XXXXXX"
        />
      </div>
      <div>
        <label htmlFor="phone" className={label}>Mobile number used</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" required defaultValue={state.phone} className={input} placeholder="0917 123 4567" />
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
  );
}
