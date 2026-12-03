import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** The signed-in admin, or a redirect. Request-cached. */
export const requireAdmin = cache(async () => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return { supabase, user: auth.user, isAdmin: Boolean(isAdmin) };
});

export async function adminOrThrow() {
  const ctx = await requireAdmin();
  if (!ctx.isAdmin) throw new Error("Not an admin");
  return ctx;
}
