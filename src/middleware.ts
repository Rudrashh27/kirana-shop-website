import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith("/owner") || pathname === "/owner/login") {
    return NextResponse.next();
  }

  // 1. Check Supabase Auth when configured
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && anon && !url.includes("your-project-id") && !anon.includes("your-supabase")) {
    const res = NextResponse.next({ request: { headers: req.headers } });
    const supabase = createServerClient(url, anon, {
      cookies: {
        getAll() {
          return req.cookies.getAll();
        },
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options?: Record<string, unknown>;
          }>
        ) {
          cookiesToSet.forEach(({ name, value, options }) =>
            res.cookies.set(name, value, options as Parameters<typeof res.cookies.set>[2])
          );
        },
      },
    });
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      return res;
    }
    // Also check local register cookie fallback if user signed in via demo login
    const localSession = req.cookies.get("kirana_owner_session")?.value;
    if (localSession) return res;

    const loginUrl = new URL("/owner/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. Local register cookie protection when Supabase keys are not yet set
  const localSession = req.cookies.get("kirana_owner_session")?.value;
  if (!localSession) {
    const loginUrl = new URL("/owner/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/owner/:path*"],
};
