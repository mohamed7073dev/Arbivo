import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicConfig } from "@/lib/env";
import type { Database } from "./database.types";

const PROTECTED_PREFIXES = ["/dashboard"];
const AUTH_PAGES = ["/login", "/register"];

/**
 * Refreshes the Supabase session cookie on every request and gates protected routes.
 * Page-level checks (src/lib/auth/dal.ts) still verify the user before returning data.
 */
export async function updateSession(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  const config = getSupabasePublicConfig();

  if (!config) {
    // Fail closed: without Supabase, nobody can be signed in.
    if (isProtected) return redirectToLogin(request, pathname + search);
    return NextResponse.next({ request });
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        // When a request carries a session that was already revoked (e.g. a background
        // prefetch that started before a password change rotated the session), Supabase
        // answers by deleting every auth cookie. Applying that here would race with — and
        // wipe out — the fresh session cookie the browser just received. Ignore pure
        // deletions in the proxy: the request is still treated as signed out, and explicit
        // logouts go through the signOut Server Action, which does clear cookies.
        if (cookiesToSet.length > 0 && cookiesToSet.every(isCookieRemoval)) return;
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // IMPORTANT: no code between client creation and getClaims(). getClaims() validates
  // the JWT (and refreshes it when needed), unlike getSession().
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims?.sub);

  if (isProtected && !isSignedIn) {
    return withCookies(redirectToLogin(request, pathname + search), response);
  }

  if (isSignedIn && AUTH_PAGES.includes(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    url.search = "";
    return withCookies(NextResponse.redirect(url), response);
  }

  return response;
}

function isCookieRemoval(cookie: { value: string; options?: { maxAge?: number } }) {
  return cookie.value === "" || cookie.options?.maxAge === 0;
}

function redirectToLogin(request: NextRequest, next: string) {
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  url.searchParams.set("next", next);
  return NextResponse.redirect(url);
}

/** Carries refreshed auth cookies over to a redirect response. */
function withCookies(target: NextResponse, source: NextResponse) {
  source.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
  const cacheControl = source.headers.get("Cache-Control");
  if (cacheControl) target.headers.set("Cache-Control", cacheControl);
  return target;
}
