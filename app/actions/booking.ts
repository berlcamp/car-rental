"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { friendlyError } from "@/lib/errors";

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

export type TrackState = { error?: string; reference?: string; phone?: string };

export async function trackBooking(_prev: TrackState, form: FormData): Promise<TrackState> {
  const reference = String(form.get("reference") ?? "").trim().toUpperCase();
  const phone = String(form.get("phone") ?? "").trim();
  if (!reference || phone.replace(/\D/g, "").length < 10) {
    return { error: "Enter your booking reference and the mobile number you used.", reference, phone };
  }
  const supabase = await createClient();
  const ref = reference.startsWith("OZR-") ? reference : `OZR-${reference.replace(/^OZR/, "")}`;
  const { data } = await supabase.rpc("find_booking", { p_reference: ref, p_phone: phone });
  if (!data) return { error: "We couldn't find a booking with that reference and number.", reference, phone };
  const { token } = data as { token: string };
  redirect(`/booking/${ref}?t=${token}`);
}
