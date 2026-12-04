import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicConfig } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers.
 * Create a new client per request — never share one between requests.
 * Returns null when Supabase environment variables are not configured.
 */
export async function createClient() {
  // Read cookies first so callers are always request-time (never prerendered),
  // whether or not Supabase is configured.
  const cookieStore = await cookies();
  const config = getSupabasePublicConfig();
  if (!config) return null;

  return createServerClient<Database>(config.url, config.publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component, where cookies are read-only. The proxy
          // (src/proxy.ts) refreshes sessions, so this can safely be ignored.
        }
      },
    },
  });
}
