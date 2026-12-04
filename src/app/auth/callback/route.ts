import { NextResponse, type NextRequest } from "next/server";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * PKCE callback: Supabase redirects here with `?code=` after email verification,
 * password recovery or (future) OAuth sign-in. Exchanges the code for a session.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeRedirectPath(searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    if (supabase) {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) return NextResponse.redirect(new URL(next, origin));
    }
  }

  const failure = new URL("/login", origin);
  failure.searchParams.set("error", "link_invalid");
  return NextResponse.redirect(failure);
}
