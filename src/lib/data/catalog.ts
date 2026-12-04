import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { PLAN_MARKETING } from "@/config/plans";
import { createPublicClient } from "@/lib/supabase/public";
import type { Tables } from "@/lib/supabase/database.types";

export type PublicPlan = Pick<
  Tables<"plans">,
  | "id"
  | "slug"
  | "name"
  | "description"
  | "monthly_price_cents"
  | "currency"
  | "monthly_analysis_limit"
  | "features"
  | "sort_order"
>;
export type Category = Pick<
  Tables<"categories">,
  "id" | "slug" | "name" | "description" | "parent_category_id" | "availability" | "sort_order"
>;
export type Product = Pick<
  Tables<"products">,
  "id" | "category_id" | "slug" | "brand" | "name" | "release_year" | "sort_order"
>;

/**
 * Public plans for pricing displays. Reads the database (source of truth); falls back
 * to the launch defaults in src/config/plans.ts if Supabase is not configured.
 */
export async function getPublicPlans(): Promise<{
  plans: PublicPlan[];
  source: "database" | "fallback";
}> {
  "use cache";
  cacheLife("hours");
  cacheTag("plans");

  const supabase = createPublicClient();
  if (supabase) {
    const { data, error } = await supabase
      .from("plans")
      .select(
        "id, slug, name, description, monthly_price_cents, currency, monthly_analysis_limit, features, sort_order",
      )
      .order("sort_order");
    if (!error && data && data.length > 0) return { plans: data, source: "database" };
  }
  return {
    source: "fallback",
    plans: PLAN_MARKETING.map((p, i) => ({
      id: p.slug,
      slug: p.slug,
      name: p.name,
      description: p.tagline,
      monthly_price_cents: p.defaultMonthlyPriceCents,
      currency: "USD",
      monthly_analysis_limit: p.defaultMonthlyAnalysisLimit,
      features: p.defaultFeatures,
      sort_order: i,
    })),
  };
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name, description, parent_category_id, availability, sort_order")
    .order("sort_order");
  if (error) throw new Error("Could not load categories.");
  return data;
}

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("products")
    .select("id, category_id, slug, brand, name, release_year, sort_order")
    .order("sort_order");
  if (error) throw new Error("Could not load products.");
  return data;
}

/** Leaf categories (those with no children) — the ones products and analyses attach to. */
export function leafCategories(categories: Category[]): Category[] {
  const parents = new Set(categories.map((c) => c.parent_category_id).filter(Boolean));
  return categories.filter((c) => !parents.has(c.id));
}
