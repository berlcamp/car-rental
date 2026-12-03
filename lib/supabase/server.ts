import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { COOKIE_NAME, SCHEMA, SUPABASE_KEY, SUPABASE_URL } from "./config";

/** RLS-bound server client. There is no service-role key anywhere in this app. */
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    db: { schema: SCHEMA },
    cookieOptions: { name: COOKIE_NAME },
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components can't write cookies; proxy.ts refreshes the session.
        }
      },
    },
  });
}
