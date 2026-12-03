"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { friendlyError } from "@/lib/errors";
import type { BookingStatus } from "@/lib/types";

export type BookState = { error?: string; fields?: Record<string, string> };

export async function createBooking(_prev: BookState, form: FormData): Promise<BookState> {
  const f = (k: string) => String(form.get(k) ?? "").trim();
  const fields = { name: f("name"), phone: f("phone"), email: f("email"), notes: f("notes") };

  if (!fields.name) return { error: friendlyError("NAME_REQUIRED"), fields };
  if (fields.phone.replace(/\D/g, "").length < 10) return { error: friendlyError("PHONE_INVALID"), fields };
  if (fields.email && !/^\S+@\S+\.\S+$/.test(fields.email)) return { error: "Please check your email address.", fields };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_booking", {
    p_car_id: f("car"),
    p_destination_id: f("dest"),
    p_start: f("from"),
    p_end: f("to"),
    p_pickup_time: f("time") || null,
    p_name: fields.name,
    p_phone: fields.phone,
    p_email: fields.email || null,
    p_notes: fields.notes || null,
  });

  if (error || !data) return { error: friendlyError(error?.message), fields };

  const { reference, token } = data as { reference: string; token: string };
  redirect(`/booking/${reference}?t=${token}`);
}

export type TrackMatch = {
  reference: string;
  token: string;
  car: string;
  start_date: string;
  end_date: string;
  status: BookingStatus;
};
export type TrackState = { error?: string; query?: string; phone?: string; matches?: TrackMatch[] };

/**
 * Find a booking by its reference (opens it) or by the mobile number used
 * (opens it if there's one, otherwise lists that number's bookings).
 */
export async function trackBooking(_prev: TrackState, form: FormData): Promise<TrackState> {
  const query = String(form.get("query") ?? "").trim();
  const digits = query.replace(/\D/g, "");
  const looksLikePhone = /^[\d\s()+-]+$/.test(query) && digits.length >= 10;
  const supabase = await createClient();

  if (looksLikePhone) {
    const { data } = await supabase.rpc("find_bookings_by_phone", { p_phone: query });
    const matches = (data ?? []) as TrackMatch[];
    if (matches.length === 0) return { error: "No bookings were made with that mobile number.", query };
    if (matches.length === 1) redirect(`/booking/${matches[0].reference}?t=${matches[0].token}`);
    return { query, phone: maskPhone(digits), matches };
  }

  const cleaned = query.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^OZR/, "");
  if (cleaned.length !== 6) {
    return { error: "Enter your booking reference (like OZR-7K2M9Q) or the mobile number you used.", query };
  }
  const reference = `OZR-${cleaned}`;
  const { data } = await supabase.rpc("find_booking_by_reference", { p_reference: reference });
  if (!data) return { error: `We couldn't find booking ${reference}. Check the code, or search by mobile number.`, query };
  const { token } = data as { token: string };
  redirect(`/booking/${reference}?t=${token}`);
}

/** "09171234567" -> "0917 *** 4567" */
function maskPhone(digits: string) {
  const local = digits.length > 10 ? "0" + digits.slice(-10) : digits.padStart(11, "0");
  return `${local.slice(0, 4)} *** ${local.slice(-4)}`;
}
