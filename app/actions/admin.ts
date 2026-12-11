"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adminOrThrow } from "@/lib/admin";
import { createClient } from "@/lib/supabase/server";
import { friendlyError } from "@/lib/errors";
import type { AvailableCar, BookingStatus } from "@/lib/types";
import { daysBetween, isoDate } from "@/lib/utils";

export type FormState = { error?: string; ok?: boolean };

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

// ------------------------------------------------------------------ auth ---
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// -------------------------------------------------------------- bookings ---
const ALLOWED: Record<string, BookingStatus[]> = {
  confirmed: ["awaiting_payment", "for_verification", "rejected"],
  rejected: ["for_verification"],
  cancelled: ["awaiting_payment", "for_verification", "confirmed", "rejected"],
  completed: ["confirmed"],
};

export async function setBookingStatus(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase, user } = await adminOrThrow();
  const id = s(form, "id");
  const status = s(form, "status") as BookingStatus;
  const notes = s(form, "notes");
  const from = ALLOWED[status];
  if (!from) return { error: "Unknown action." };
  if (status === "rejected" && !notes) return { error: "Tell the customer why, so they can fix it." };

  const patch: Record<string, unknown> = { status, reviewed_by: user.id, reviewed_at: new Date().toISOString() };
  if (notes || status === "rejected") patch.admin_notes = notes || null;

  const { data, error } = await supabase.from("bookings").update(patch).eq("id", id).in("status", from).select("id");
  if (error) {
    return { error: error.code === "23P01" ? "These dates now overlap another booking for this car." : error.message };
  }
  if (!data?.length) return { error: "This booking changed in the meantime. Refresh and try again." };

  revalidatePath("/admin", "layout");
  return { ok: true };
}

/**
 * Extend a confirmed booking to a later return date (the customer called).
 * Price follows the booking's own daily rate; the downpayment already paid
 * stays as is, so the extra days go onto the balance due at pickup. The
 * bookings_no_overlap constraint refuses dates another booking holds.
 */
export async function extendBooking(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase, user } = await adminOrThrow();
  const id = s(form, "id");
  const newEnd = s(form, "end_date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(newEnd)) return { error: "Pick the new return date." };

  const { data: b, error: readError } = await supabase
    .from("bookings")
    .select("start_date, end_date, daily_rate, status")
    .eq("id", id)
    .maybeSingle();
  if (readError || !b) return { error: "Booking not found." };
  if (b.status !== "confirmed") return { error: "Only confirmed bookings can be extended." };
  if (newEnd <= b.end_date) return { error: "The new return date must be after the current one." };

  const days = daysBetween(b.start_date, newEnd);
  if (days > 60) return { error: "Bookings can run up to 60 days." };

  const { data, error } = await supabase
    .from("bookings")
    .update({
      end_date: newEnd,
      days,
      total_amount: Number(b.daily_rate) * days,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("status", "confirmed")
    .eq("end_date", b.end_date) // someone else changed it meanwhile -> no rows
    .select("id");
  if (error) {
    return { error: error.code === "23P01" ? "This car is booked by someone else on those dates. Pick an earlier return date." : error.message };
  }
  if (!data?.length) return { error: "This booking changed in the meantime. Refresh and try again." };

  revalidatePath("/admin", "layout");
  revalidatePath("/booking/[reference]", "page");
  return { ok: true };
}

/** Cars free for the whole stretch, for the "Add booking" form. */
export async function findAvailableCars(from: string, to: string): Promise<{ cars: AvailableCar[]; error?: string }> {
  const { supabase } = await adminOrThrow();
  if (!isoDate(from) || !isoDate(to)) return { cars: [], error: "Choose the pickup and return dates." };
  const { data, error } = await supabase.rpc("available_cars", { p_start: from, p_end: to });
  if (error) return { cars: [], error: "Couldn't load the cars. Change a date to try again." };
  return { cars: (data ?? []) as AvailableCar[] };
}

/** A booking taken in person, by phone or on Facebook. */
export async function addBooking(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await adminOrThrow();
  const email = s(form, "email");
  const paid = s(form, "paid");
  if (!s(form, "car")) return { error: "Choose a car." };
  if (!s(form, "dest")) return { error: "Choose a destination." };
  if (!isoDate(s(form, "from")) || !isoDate(s(form, "to"))) return { error: "Choose the pickup and return dates." };
  if (email && !/^\S+@\S+\.\S+$/.test(email)) return { error: "Please check the email address." };
  if (paid !== "yes" && paid !== "no") return { error: "Choose whether the downpayment is paid." };

  const { data, error } = await supabase.rpc("admin_create_booking", {
    p_source: s(form, "source"),
    p_paid: paid === "yes",
    p_car_id: s(form, "car"),
    p_destination_id: s(form, "dest"),
    p_start: s(form, "from"),
    p_end: s(form, "to"),
    p_pickup_time: s(form, "time") || null,
    p_name: s(form, "name"),
    p_phone: s(form, "phone"),
    p_email: email || null,
    p_notes: s(form, "notes") || null,
  });
  if (error || !data) return { error: friendlyError(error?.message) };

  revalidatePath("/admin", "layout");
  redirect(`/admin/bookings/${data}`);
}

export async function saveBookingNotes(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await adminOrThrow();
  const { error } = await supabase.from("bookings").update({ admin_notes: s(form, "notes") || null }).eq("id", s(form, "id"));
  if (error) return { error: error.message };
  revalidatePath("/admin", "layout");
  return { ok: true };
}

// ------------------------------------------------------------------ cars ---
export async function saveCar(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await adminOrThrow();
  const id = s(form, "id");
  const rate = Number(s(form, "daily_rate"));
  const seats = Number(s(form, "seats"));
  const year = s(form, "year") ? Number(s(form, "year")) : null;
  if (!s(form, "name")) return { error: "Name is required." };
  if (!s(form, "car_type_id")) return { error: "Choose a car type." };
  if (!(rate > 0)) return { error: "Daily rate must be more than zero." };
  if (!(seats >= 1)) return { error: "Seats must be at least 1." };

  const row = {
    name: s(form, "name"),
    car_type_id: s(form, "car_type_id"),
    year,
    plate_no: s(form, "plate_no") || null,
    seats,
    transmission: s(form, "transmission") || "automatic",
    fuel: s(form, "fuel") || "gasoline",
    daily_rate: rate,
    image_url: s(form, "image_url") || null,
    features: s(form, "features").split(",").map((x) => x.trim()).filter(Boolean),
    is_active: form.get("is_active") === "on",
  };

  const { error } = id ? await supabase.from("cars").update(row).eq("id", id) : await supabase.from("cars").insert(row);
  if (error) return { error: error.code === "23505" ? "Another car already has that plate number." : error.message };

  revalidatePath("/", "layout");
  redirect("/admin/cars");
}

export async function saveCarType(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await adminOrThrow();
  const id = s(form, "id");
  const name = s(form, "name");
  if (!name) return { error: "Name is required." };
  let error;
  if (id) {
    ({ error } = await supabase.from("car_types").update({ name }).eq("id", id));
  } else {
    // New types go to the bottom of the list.
    const { data: last } = await supabase.from("car_types").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    ({ error } = await supabase.from("car_types").insert({ name, sort_order: (last?.sort_order ?? 0) + 1 }));
  }
  if (error) return { error: error.code === "23505" ? "That type already exists." : error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Swap a type with its neighbour, renumbering 1..n so ties never stick. */
export async function moveCarType(id: string, direction: "up" | "down"): Promise<FormState> {
  const { supabase } = await adminOrThrow();
  const { data, error } = await supabase.from("car_types").select("id, sort_order").order("sort_order").order("name");
  if (error) return { error: error.message };
  const ids = (data ?? []).map((r) => r.id as string);
  const i = ids.indexOf(id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return { ok: true };
  [ids[i], ids[j]] = [ids[j], ids[i]];

  const current = new Map((data ?? []).map((r) => [r.id as string, r.sort_order as number]));
  const changed = ids.map((tid, k) => ({ tid, order: k + 1 })).filter(({ tid, order }) => current.get(tid) !== order);
  const results = await Promise.all(changed.map(({ tid, order }) => supabase.from("car_types").update({ sort_order: order }).eq("id", tid)));
  const failed = results.find((r) => r.error);
  if (failed?.error) return { error: failed.error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------------------------------------------------------- destinations ---
export async function saveDestination(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await adminOrThrow();
  const id = s(form, "id");
  const row = {
    name: s(form, "name"),
    area: s(form, "area"),
    min_days: Number(s(form, "min_days") || 1),
    sort_order: Number(s(form, "sort_order") || 0),
    is_active: form.get("is_active") === "on",
  };
  if (!row.name) return { error: "Name is required." };
  if (!(row.min_days >= 1)) return { error: "Minimum days must be at least 1." };
  const { error } = id ? await supabase.from("destinations").update(row).eq("id", id) : await supabase.from("destinations").insert(row);
  if (error) return { error: error.code === "23505" ? "That destination already exists." : error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteDestination(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await adminOrThrow();
  const { error } = await supabase.from("destinations").delete().eq("id", s(form, "id"));
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}

// -------------------------------------------------------------- settings ---
export async function saveSettings(_p: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await adminOrThrow();
  const pct = Number(s(form, "downpayment_percent"));
  const hold = Number(s(form, "hold_hours"));
  if (!(pct > 0 && pct <= 100)) return { error: "Downpayment must be between 1 and 100%." };
  if (!(hold >= 1 && hold <= 72)) return { error: "Hold time must be 1–72 hours." };
  const gcashOn = form.get("gcash_enabled") === "on";
  const mayaOn = form.get("maya_enabled") === "on";
  if (gcashOn && !s(form, "gcash_number")) return { error: "Enter the GCash number, or turn GCash off." };
  if (mayaOn && !s(form, "maya_number")) return { error: "Enter the Maya number, or turn Maya off." };

  const { error } = await supabase
    .from("payment_settings")
    .update({
      business_name: s(form, "business_name") || "Ozamiz Car Rental",
      contact_phone: s(form, "contact_phone") || null,
      downpayment_percent: pct,
      hold_hours: hold,
      gcash_enabled: gcashOn,
      gcash_name: s(form, "gcash_name") || null,
      gcash_number: s(form, "gcash_number") || null,
      gcash_qr_url: s(form, "gcash_qr_url") || null,
      maya_enabled: mayaOn,
      maya_name: s(form, "maya_name") || null,
      maya_number: s(form, "maya_number") || null,
      maya_qr_url: s(form, "maya_qr_url") || null,
      instructions: s(form, "instructions") || null,
    })
    .eq("id", 1);
  if (error) return { error: error.message };
  revalidatePath("/", "layout");
  return { ok: true };
}
