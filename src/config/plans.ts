import type { FeatureKey } from "@/lib/entitlements/features";

/**
 * Marketing copy for plans, plus the launch-default prices and limits.
 *
 * SOURCE OF TRUTH: the `plans` table in Supabase. The pricing page reads prices and
 * limits from the database; the values below are used only as an offline fallback
 * (e.g. before Supabase is configured) and must match
 * supabase/migrations/20261204000300_reference_data.sql (enforced by a unit test).
 */
export type PlanSlug = "preview" | "starter" | "pro" | "elite";

export type PlanMarketing = {
  slug: PlanSlug;
  name: string;
  tagline: string;
  /** Fallback values — the database wins when available. */
  defaultMonthlyPriceCents: number;
  defaultMonthlyAnalysisLimit: number;
  defaultFeatures: FeatureKey[];
  /** Category names shown on the pricing page. */
  categories: string[];
  /** Plain-language bullets. `planned: true` marks items that are not live yet. */
  highlights: { text: string; planned?: boolean }[];
  recommended?: boolean;
};

export const PLAN_MARKETING: PlanMarketing[] = [
  {
    slug: "preview",
    name: "Preview",
    tagline: "Explore Arbivo for free.",
    defaultMonthlyPriceCents: 0,
    defaultMonthlyAnalysisLimit: 10,
    defaultFeatures: ["profit_calculator", "saved_analyses"],
    categories: ["Gaming consoles (preview)"],
    highlights: [
      { text: "Basic profit calculator" },
      { text: "Save a limited number of analyses" },
      { text: "Gaming console category preview" },
      { text: "Demonstration of upcoming deal discovery" },
    ],
  },
  {
    slug: "starter",
    name: "Starter",
    tagline: "For gaming-focused resellers.",
    defaultMonthlyPriceCents: 999,
    defaultMonthlyAnalysisLimit: 100,
    defaultFeatures: [
      "profit_calculator",
      "saved_analyses",
      "deal_discovery",
      "watchlist",
      "resale_estimates",
    ],
    categories: ["Gaming consoles", "Video games", "Gaming accessories"],
    highlights: [
      { text: "Profit calculator and saved analyses" },
      { text: "Deal discovery for supported categories", planned: true },
      { text: "Watchlist", planned: true },
      { text: "Resale price estimates", planned: true },
    ],
  },
  {
    slug: "pro",
    name: "Pro",
    tagline: "Expand into electronics.",
    defaultMonthlyPriceCents: 1999,
    defaultMonthlyAnalysisLimit: 500,
    defaultFeatures: [
      "profit_calculator",
      "saved_analyses",
      "deal_discovery",
      "watchlist",
      "resale_estimates",
      "advanced_filtering",
      "deal_notifications",
      "ai_identification",
    ],
    categories: [
      "Everything in Starter",
      "Smartphones & tablets",
      "Laptops & desktops",
      "Graphics cards, processors & components",
      "Audio equipment",
    ],
    highlights: [
      { text: "Everything in Starter" },
      { text: "Advanced filtering", planned: true },
      { text: "Deal notifications", planned: true },
      { text: "AI-assisted product identification", planned: true },
    ],
    recommended: true,
  },
  {
    slug: "elite",
    name: "Elite",
    tagline: "Every category, plus business tools.",
    defaultMonthlyPriceCents: 3999,
    defaultMonthlyAnalysisLimit: 2000,
    defaultFeatures: [
      "profit_calculator",
      "saved_analyses",
      "deal_discovery",
      "watchlist",
      "resale_estimates",
      "advanced_filtering",
      "deal_notifications",
      "ai_identification",
      "priority_notifications",
      "advanced_analytics",
      "inventory_management",
      "profit_tracking",
    ],
    categories: [
      "Everything in Pro",
      "Power tools",
      "Cameras & photography",
      "Collectibles",
      "Home appliances",
      "All future categories",
    ],
    highlights: [
      { text: "Everything in Pro" },
      { text: "Priority deal notifications", planned: true },
      { text: "Advanced analytics", planned: true },
      { text: "Inventory management & profit tracking", planned: true },
    ],
  },
];

export function getPlanMarketing(slug: string): PlanMarketing | undefined {
  return PLAN_MARKETING.find((p) => p.slug === slug);
}
