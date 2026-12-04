import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Cookie-free Supabase client for PUBLIC reference data (plans, categories, products).
 * Safe to use inside `"use cache"` functions because it never reads the request.
 */
export function createPublicClient() {
  const config = getSupabasePublicConfig();
  if (!config) return null;
  return createSupabaseClient<Database>(config.url, config.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
