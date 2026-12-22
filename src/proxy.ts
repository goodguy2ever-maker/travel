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
    pathname === "/llms.txt" ||
    pathname === "/payment" ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Admin & CRM routes: enforce noindex, security headers & staff auth guard
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/crm") ||
    pathname === "/cms-access"
  ) {
    const applyAdminHeaders = (res: NextResponse) => {
      res.headers.set("X-Robots-Tag", "noindex, nofollow");
      res.headers.set("X-Frame-Options", "DENY");
      res.headers.set("X-Content-Type-Options", "nosniff");
      res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
      return res;
    };

    let response = applyAdminHeaders(NextResponse.next({ request }));

    // Conceal legacy /admin/login endpoint so CMS login lives only at /cms-access
    if (pathname === "/admin/login") {
      return applyAdminHeaders(new NextResponse("Not Found", { status: 404 }));
    }

    if (pathname === "/cms-access" || pathname === "/crm/login") {
      return response;
    }

    const buildLoginRedirect = () => {
      const loginUrl = request.nextUrl.clone();
      if (pathname.startsWith("/crm")) {
        loginUrl.pathname = "/crm/login";
        if (pathname !== "/crm") {
          loginUrl.searchParams.set("next", pathname);
        }
      } else {
        loginUrl.pathname = "/cms-access";
        if (pathname !== "/admin") {
          loginUrl.searchParams.set("next", pathname);
        }
      }
      return NextResponse.redirect(loginUrl);
    };

    if (!isSupabaseConfigured()) {
      const demoRole = request.cookies.get(DEMO_ADMIN_COOKIE)?.value;
      if (!demoRole || !["admin", "manager", "content_manager"].includes(demoRole)) {
        return buildLoginRedirect();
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

    const { data, error } = await supabase.auth.getClaims();

    if (error || !data?.claims?.sub) {
      return buildLoginRedirect();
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
    if (pathname === `/${firstSegment}/payment`) {
      const url = request.nextUrl.clone();
      url.pathname = "/payment";
      return NextResponse.redirect(url);
    }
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
