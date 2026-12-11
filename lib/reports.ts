import type { AdminBooking } from "./types";
import { isoDate, plusDays } from "./utils";

export type ReportBooking = Pick<
  AdminBooking,
  | "id" | "reference" | "customer_name" | "car_id" | "status" | "source" | "start_date" | "end_date" | "days"
  | "total_amount" | "downpayment_amount" | "payment_method"
> & { cars: { name: string; plate_no: string | null } | null };

export type CollectionBooking = ReportBooking & { confirmed_at: string | null; completed_at: string | null };

export type Payment = {
  key: string;
  booking: CollectionBooking;
  kind: "Downpayment" | "Balance";
  method: string;
  amount: number;
  at: string;
};

export type Tally = { label: string; count: number; amount: number };

export const REPORT_FIELDS =
  "id, reference, customer_name, car_id, status, source, start_date, end_date, days, total_amount, downpayment_amount, payment_method, cars(name, plate_no)";

/** Statuses that count as real business, as opposed to cancelled or unpaid. */
export const isEarning = (b: Pick<ReportBooking, "status">) => b.status === "confirmed" || b.status === "completed";

/** The dates asked for, defaulting to this month so far. Reversed dates are swapped. */
export function reportRange(from: unknown, to: unknown, today: string) {
  const a = isoDate(typeof from === "string" ? from : null) ?? today.slice(0, 8) + "01";
  const b = isoDate(typeof to === "string" ? to : null) ?? today;
  return a <= b ? { from: a, to: b } : { from: b, to: a };
}

/** Philippine calendar days as instants: [start of `from`, start of the day after `to`). */
export function rangeInstants(from: string, to: string) {
  const at = (d: string) => new Date(`${d}T00:00:00+08:00`).toISOString();
  return { start: at(from), end: at(plusDays(to, 1)) };
}

/**
 * Money received in the range, newest first. A booking can appear twice: its
 * downpayment (when confirmed) and its balance (when completed).
 */
export function paymentsIn(bookings: CollectionBooking[], start: string, end: string): Payment[] {
  const s = Date.parse(start);
  const e = Date.parse(end);
  const inside = (t: string | null): t is string => t !== null && Date.parse(t) >= s && Date.parse(t) < e;
  const out: Payment[] = [];
  for (const b of bookings) {
    const down = Number(b.downpayment_amount);
    const balance = Number(b.total_amount) - down;
    if (inside(b.confirmed_at)) {
      const method = b.payment_method === "gcash" ? "GCash" : b.payment_method === "maya" ? "Maya" : "Paid in person";
      out.push({ key: `${b.id}-d`, booking: b, kind: "Downpayment", method, amount: down, at: b.confirmed_at });
    }
    if (inside(b.completed_at) && balance > 0) {
      out.push({ key: `${b.id}-b`, booking: b, kind: "Balance", method: "Paid in person", amount: balance, at: b.completed_at });
    }
  }
  return out.sort((x, y) => Date.parse(y.at) - Date.parse(x.at));
}

/** Count and add up items by a key, biggest amount first. */
export function tally<T>(items: T[], key: (t: T) => string, label: (t: T) => string, amount: (t: T) => number): Tally[] {
  const m = new Map<string, Tally>();
  for (const t of items) {
    const cur = m.get(key(t)) ?? { label: label(t), count: 0, amount: 0 };
    cur.count += 1;
    cur.amount += amount(t);
    m.set(key(t), cur);
  }
  return [...m.values()].sort((a, b) => b.amount - a.amount || b.count - a.count);
}

export function vehicleLabel(c: { name: string; plate_no: string | null } | null) {
  return c ? `${c.name}${c.plate_no ? ` (${c.plate_no})` : ""}` : "Unknown vehicle";
}
