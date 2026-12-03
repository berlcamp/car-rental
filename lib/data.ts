import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Destination, PaymentSettings } from "@/lib/types";

export const getDestinations = cache(async (): Promise<Destination[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("destinations")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  return (data ?? []) as Destination[];
});

export const getSettings = cache(async (): Promise<PaymentSettings> => {
  const supabase = await createClient();
  const { data } = await supabase.from("payment_settings").select("*").eq("id", 1).single();
  return data as PaymentSettings;
});

/** One tile per body type with its cheapest daily rate, for the home page. */
export const getFleetSummary = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("cars")
    .select("daily_rate, seats, image_url, car_types(name, description, sort_order)")
    .eq("is_active", true);
  const rows = (data ?? []) as unknown as {
    daily_rate: number;
    seats: number;
    image_url: string | null;
    car_types: { name: string; description: string | null; sort_order: number } | null;
  }[];
  const map = new Map<string, { name: string; description: string | null; sort: number; from: number; seats: number; count: number; image: string | null }>();
  for (const r of rows) {
    const t = r.car_types;
    if (!t) continue;
    const cur = map.get(t.name);
    if (!cur) {
      map.set(t.name, { name: t.name, description: t.description, sort: t.sort_order, from: Number(r.daily_rate), seats: r.seats, count: 1, image: r.image_url });
    } else {
      cur.from = Math.min(cur.from, Number(r.daily_rate));
      cur.seats = Math.max(cur.seats, r.seats);
      cur.count += 1;
      cur.image ??= r.image_url;
    }
  }
  return [...map.values()].sort((a, b) => a.sort - b.sort);
});
