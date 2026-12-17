import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { DEFAULT_LOCALE, isValidLocale } from "@/lib/i18n/config";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_ADMIN_COOKIE } from "@/lib/auth/rbac";

const PUBLIC_UNLOCALIZED_PREFIXES = [
  "/tours",
  "/destinations",
  "/about",
  "/corporate",
  "/contacts",
  "/faq",
  "/reviews",
  "/privacy",
  "/terms",
];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Skip static/SEO/API paths
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/sitemap.xml" ||
    pathname === "/robots.txt" ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Admin routes: enforce noindex, security headers & staff auth guard
  if (pathname.startsWith("/admin")) {
    const applyAdminHeaders = (res: NextResponse) => {
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      res.headers.set("X-Frame-Options", "DENY");
      res.headers.set("X-Content-Type-Options", "nosniff");
      res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
      return res;
    };

    let response = applyAdminHeaders(NextResponse.next({ request }));

    if (pathname === "/admin/login") {
      return response;
    }

    if (!isSupabaseConfigured()) {
      const demoRole = request.cookies.get(DEMO_ADMIN_COOKIE)?.value;
      if (!demoRole || !["admin", "manager", "content_manager"].includes(demoRole)) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/admin/login";
        return NextResponse.redirect(loginUrl);
      }
      return response;
    }

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            response = applyAdminHeaders(NextResponse.next({ request }));
            cookiesToSet.forEach(({ name, value, options }) =>
              response.cookies.set(name, value, options)
            );
          },
        },
      }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      return NextResponse.redirect(loginUrl);
    }

    const { data: staffProfile } = await supabase
      .from("users")
      .select("is_active, user_roles(role)")
      .eq("id", user.id)
      .maybeSingle();

    const rolesData = staffProfile?.user_roles as unknown;
    const hasStaffRole = Array.isArray(rolesData)
      ? Boolean(rolesData[0]?.role)
      : Boolean(rolesData && typeof rolesData === "object" && "role" in rolesData);

    if (!staffProfile || !staffProfile.is_active || !hasStaffRole) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/admin/login";
      return NextResponse.redirect(loginUrl);
    }

    return response;
  }

  // Root path -> redirect to preferred locale cookie or DEFAULT_LOCALE
  const savedLocale = request.cookies.get("sh_locale")?.value;
  const preferredLocale = savedLocale && isValidLocale(savedLocale) ? savedLocale : DEFAULT_LOCALE;

  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = `/${preferredLocale}`;
    return NextResponse.redirect(url);
  }

  // If URL already starts with /ru, /uz, or /en -> persist cookie and continue
  const firstSegment = pathname.split("/")[1];
  if (isValidLocale(firstSegment)) {
    const response = NextResponse.next();
    if (savedLocale !== firstSegment) {
      response.cookies.set("sh_locale", firstSegment, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
        sameSite: "lax",
      });
    }
    return response;
  }

  // Redirect unlocalized public URLs (e.g., /tours -> /ru/tours)
  const matchesPublic = PUBLIC_UNLOCALIZED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (matchesPublic) {
    const url = request.nextUrl.clone();
    url.pathname = `/${preferredLocale}${pathname}`;
    url.search = search;
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
