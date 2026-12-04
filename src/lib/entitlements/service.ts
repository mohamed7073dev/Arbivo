import "server-only";
import { cache } from "react";
import { requireUserClient } from "@/lib/auth/dal";
import { entitlementsSchema, type Entitlements } from "./schema";

/**
 * Server-side entitlement service. Reads the signed-in user's plan, usage and
 * category access from the database (public.get_my_entitlements), which is the
 * single source of truth. The database also enforces these rules on writes.
 */
export const getMyEntitlements = cache(async (): Promise<Entitlements> => {
  const { supabase } = await requireUserClient();
  const { data, error } = await supabase.rpc("get_my_entitlements");
  if (error) throw new Error("Could not load your subscription details.");
  return entitlementsSchema.parse(data);
});
