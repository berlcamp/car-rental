import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * The signed-in admin, or a redirect. Request-cached.
 *
 * getClaims verifies the session token locally (no round trip to Supabase
 * Auth when the project signs with asymmetric keys), which makes every admin
 * navigation faster than getUser. The database still enforces access through
 * RLS and is_admin() on every query.
 */
export const requireAdmin = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  const user = { id: claims.sub, email: typeof claims.email === "string" ? claims.email : undefined };
  return { supabase, user, isAdmin: Boolean(isAdmin) };
});

export async function adminOrThrow() {
  const ctx = await requireAdmin();
  if (!ctx.isAdmin) throw new Error("Not an admin");
  return ctx;
}

/** Bookings waiting for a payment check: the red badge on the nav. Request-cached. */
export const pendingCount = cache(async () => {
  const { supabase } = await requireAdmin();
  const { count } = await supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "for_verification");
  return count ?? 0;
});
