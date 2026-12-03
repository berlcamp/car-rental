import type { BookingStatus } from "./types";

export const STATUS: Record<BookingStatus, { label: string; tone: string; dot: string }> = {
  awaiting_payment: { label: "Awaiting payment", tone: "bg-amber-50 text-amber-800 ring-amber-200", dot: "bg-amber-500" },
  for_verification: { label: "Verifying payment", tone: "bg-sky-50 text-sky-800 ring-sky-200", dot: "bg-sky-500" },
  confirmed: { label: "Confirmed", tone: "bg-emerald-50 text-emerald-800 ring-emerald-200", dot: "bg-emerald-500" },
  rejected: { label: "Payment rejected", tone: "bg-red-50 text-red-800 ring-red-200", dot: "bg-red-500" },
  cancelled: { label: "Cancelled", tone: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" },
  expired: { label: "Expired", tone: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-400" },
  completed: { label: "Completed", tone: "bg-indigo-50 text-indigo-800 ring-indigo-200", dot: "bg-indigo-500" },
};
