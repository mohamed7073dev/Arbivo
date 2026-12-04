import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type CurrentUser = {
  id: string;
  email: string | null;
};

/**
 * Data Access Layer: the ONLY place that establishes who the current user is.
 * Uses getClaims(), which verifies the JWT signature, instead of getSession(),
 * which trusts the cookie. Deduplicated per request with React `cache`.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims?.sub) return null;
  const email = typeof data.claims.email === "string" ? data.claims.email : null;
  return { id: data.claims.sub, email };
});

/** Returns the signed-in user or redirects to the login page. */
export async function requireUser(nextPath = "/dashboard"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

/** Returns an authenticated Supabase client together with the verified user. */
export async function requireUserClient(nextPath?: string) {
  const user = await requireUser(nextPath);
  const supabase = await createClient();
  if (!supabase) redirect("/login");
  return { user, supabase };
}
