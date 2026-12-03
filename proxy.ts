import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_NAME, SCHEMA, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

/**
 * Keeps the admin's Supabase session fresh and sends anyone without one to
 * the sign-in page. Customer pages never touch auth; the home page is matched
 * only to rescue bounced sign-ins.
 */
export async function proxy(request: NextRequest) {
  // Supabase falls back to the Site URL (this app's home page) when it won't
  // honour our callback address. Rescue those sign-ins instead of stranding
  // the admin on the customer page: finish the code exchange, or show the
  // error on the login page.
  if (!request.nextUrl.pathname.startsWith("/admin")) {
    const params = request.nextUrl.searchParams;
    const url = request.nextUrl.clone();
    url.search = "";
    if (params.has("code")) {
      url.pathname = "/auth/callback";
      url.searchParams.set("code", params.get("code")!);
      return NextResponse.redirect(url);
    }
    if (params.has("error") || params.has("error_description")) {
      url.pathname = "/admin/login";
      url.searchParams.set("error", "auth");
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    db: { schema: SCHEMA },
    cookieOptions: { name: COOKIE_NAME },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const isLogin = request.nextUrl.pathname.startsWith("/admin/login");

  if (!data?.claims && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  // "/" only to catch sign-ins Supabase bounced to the Site URL (see above).
  matcher: ["/", "/admin/:path*"],
};
