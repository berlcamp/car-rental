"use client";
import { createBrowserClient } from "@supabase/ssr";
import { COOKIE_NAME, SCHEMA, SUPABASE_KEY, SUPABASE_URL } from "./config";

export function createClient() {
  return createBrowserClient(SUPABASE_URL, SUPABASE_KEY, {
    db: { schema: SCHEMA },
    cookieOptions: { name: COOKIE_NAME },
  });
}
