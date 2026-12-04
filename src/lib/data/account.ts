import "server-only";
import { cache } from "react";
import { requireUserClient } from "@/lib/auth/dal";
import type { Tables } from "@/lib/supabase/database.types";

/**
 * Account data for the signed-in user. Every function resolves the user itself
 * (never accepts a user id from the caller) and relies on RLS as a second layer.
 */

export const getProfile = cache(async () => {
  const { user, supabase } = await requireUserClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, created_at")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw new Error("Could not load your profile.");
  const displayName = data?.display_name || user.email?.split("@")[0] || "there";
  return { id: user.id, email: user.email, displayName, profile: data };
});

export type Preferences = Pick<
  Tables<"user_preferences">,
  | "default_selling_fee_percent"
  | "default_shipping_cost_cents"
  | "default_desired_profit_cents"
  | "currency"
  | "theme"
  | "notification_preferences"
>;

export const DEFAULT_PREFERENCES: Preferences = {
  default_selling_fee_percent: 13.25,
  default_shipping_cost_cents: 0,
  default_desired_profit_cents: 0,
  currency: "USD",
  theme: "dark",
  notification_preferences: { product_updates: true, deal_alerts: false },
};

export const getPreferences = cache(async (): Promise<Preferences> => {
  const { user, supabase } = await requireUserClient();
  const { data, error } = await supabase
    .from("user_preferences")
    .select(
      "default_selling_fee_percent, default_shipping_cost_cents, default_desired_profit_cents, currency, theme, notification_preferences",
    )
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Could not load your preferences.");
  if (!data) return DEFAULT_PREFERENCES;
  // numeric columns arrive as numbers or strings depending on the driver; normalise.
  return { ...data, default_selling_fee_percent: Number(data.default_selling_fee_percent) };
});

export type SavedAnalysisSummary = Pick<
  Tables<"saved_analyses">,
  | "id"
  | "title"
  | "condition"
  | "category_id"
  | "product_id"
  | "purchase_price_cents"
  | "estimated_resale_price_cents"
  | "estimated_profit_cents"
  | "roi_percent"
  | "margin_percent"
  | "created_at"
>;

const SUMMARY_COLUMNS =
  "id, title, condition, category_id, product_id, purchase_price_cents, estimated_resale_price_cents, estimated_profit_cents, roi_percent, margin_percent, created_at";

export async function getSavedAnalyses({
  page = 1,
  pageSize = 20,
}: { page?: number; pageSize?: number } = {}) {
  const { user, supabase } = await requireUserClient();
  const from = (Math.max(1, page) - 1) * pageSize;
  const { data, error, count } = await supabase
    .from("saved_analyses")
    .select(SUMMARY_COLUMNS, { count: "exact" })
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .range(from, from + pageSize - 1);
  if (error) throw new Error("Could not load your saved analyses.");
  return { items: (data ?? []) as SavedAnalysisSummary[], total: count ?? 0 };
}

/** Totals across the user's saved analyses (bounded query; see docs/ARCHITECTURE.md). */
export const getAnalysisStats = cache(async () => {
  const { user, supabase } = await requireUserClient();
  const { data, error, count } = await supabase
    .from("saved_analyses")
    .select("estimated_profit_cents", { count: "exact" })
    .eq("user_id", user.id)
    .limit(5000);
  if (error) throw new Error("Could not load your analysis statistics.");
  const rows = data ?? [];
  const potentialProfitCents = rows.reduce(
    (sum, r) => sum + Math.max(0, Number(r.estimated_profit_cents)),
    0,
  );
  const profitableCount = rows.filter((r) => Number(r.estimated_profit_cents) > 0).length;
  return { total: count ?? rows.length, profitableCount, potentialProfitCents };
});
