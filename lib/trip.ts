import type { Destination } from "@/lib/types";
import { daysBetween, isoDate, todayPH } from "@/lib/utils";

export type Trip = { dest: Destination; from: string; to: string; time: string; days: number };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

/** Read and check a trip from the URL. Returns an error string the page can show. */
export function parseTrip(sp: SP, destinations: Destination[]): { trip: Trip } | { error: string } {
  const dest = destinations.find((d) => d.id === one(sp.dest));
  const from = isoDate(one(sp.from));
  const to = isoDate(one(sp.to));
  const rawTime = one(sp.time);
  const time = rawTime && /^\d{2}:\d{2}$/.test(rawTime) ? rawTime : "08:00";
  if (!dest) return { error: "Please choose a destination." };
  if (!from || !to) return { error: "Please choose your pickup and return dates." };
  if (from < todayPH()) return { error: "The pickup date has already passed." };
  const days = daysBetween(from, to);
  if (days < 1) return { error: "The return date must be after the pickup date." };
  if (days < dest.min_days) return { error: `${dest.name} needs at least ${dest.min_days} days of rental.` };
  return { trip: { dest, from, to, time, days } };
}

export function tripQuery(t: { dest: string; from: string; to: string; time: string }, extra: Record<string, string> = {}) {
  return new URLSearchParams({ ...t, ...extra }).toString();
}
