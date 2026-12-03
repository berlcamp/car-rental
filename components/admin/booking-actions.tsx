"use client";

import { useActionState, useState } from "react";
import { BadgeCheck, Ban, CheckCheck, Loader2, XCircle } from "lucide-react";

import { setBookingStatus, type FormState } from "@/app/actions/admin";
import { useFormToast } from "@/components/admin/use-form-toast";
import { Sheet } from "@/components/ui/sheet";
import { button, dangerButton, outlineButton, textarea } from "@/components/ui/styles";
import type { BookingStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type Target = "confirmed" | "rejected" | "cancelled" | "completed";

const COPY: Record<Target, { title: string; cta: string; notes: string; required?: boolean }> = {
  confirmed: { title: "Confirm this booking?", cta: "Confirm booking", notes: "Message for the customer (optional) — e.g. pickup address" },
  rejected: { title: "Reject this payment", cta: "Reject payment", notes: "Why? The customer sees this and can re-upload.", required: true },
  cancelled: { title: "Cancel this booking?", cta: "Cancel booking", notes: "Reason (optional) — the customer sees this" },
  completed: { title: "Mark trip as completed?", cta: "Mark completed", notes: "Notes (optional)" },
};

export function BookingActions({ id, status, hasProof }: { id: string; status: BookingStatus; hasProof: boolean }) {
  const [open, setOpen] = useState<Target | null>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (p, f) => {
    const r = await setBookingStatus(p, f);
    if (r.ok) setOpen(null);
    return r;
  }, {});
  useFormToast(state, "Booking updated");

  const can = {
    confirmed: status === "for_verification" || status === "awaiting_payment" || status === "rejected",
    rejected: status === "for_verification",
    completed: status === "confirmed",
    cancelled: ["awaiting_payment", "for_verification", "confirmed", "rejected"].includes(status),
  };
  if (!Object.values(can).some(Boolean)) return null;

  return (
    <>
      <div className="grid gap-2">
        {can.confirmed && (
          <button type="button" className={button} onClick={() => setOpen("confirmed")}>
            <BadgeCheck className="size-5" />
            {hasProof ? "Payment OK · Confirm" : "Confirm (paid in person)"}
          </button>
        )}
        {can.completed && (
          <button type="button" className={button} onClick={() => setOpen("completed")}>
            <CheckCheck className="size-5" /> Mark as completed
          </button>
        )}
        <div className="grid grid-cols-2 gap-2">
          {can.rejected && (
            <button type="button" className={cn(outlineButton, "h-12 text-red-700")} onClick={() => setOpen("rejected")}>
              <XCircle className="size-4" /> Reject payment
            </button>
          )}
          {can.cancelled && (
            <button type="button" className={cn(outlineButton, "h-12", !can.rejected && "col-span-2")} onClick={() => setOpen("cancelled")}>
              <Ban className="size-4" /> Cancel booking
            </button>
          )}
        </div>
      </div>

      <Sheet open={open !== null} onClose={() => setOpen(null)} title={open ? COPY[open].title : ""}>
        {open && (
          <form action={action} className="space-y-4 px-2 pb-2">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value={open} />
            <label className="block">
              <span className="mb-2 block text-sm text-slate-600">{COPY[open].notes}</span>
              <textarea name="notes" rows={3} required={COPY[open].required} className={textarea} />
            </label>
            <button type="submit" disabled={pending} className={open === "rejected" || open === "cancelled" ? cn(dangerButton, "h-14 w-full text-base") : button}>
              {pending && <Loader2 className="size-5 animate-spin" />}
              {COPY[open].cta}
            </button>
          </form>
        )}
      </Sheet>
    </>
  );
}
