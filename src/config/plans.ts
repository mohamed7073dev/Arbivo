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
  /** One-line summary of category access — the main difference between plans. */
  categoryHeadline: string;
  /** Category names shown on the pricing page. */
  categories: string[];
  /** Plain-language bullets. `planned: true` marks items that are not live yet. */
  highlights: { text: string; planned?: boolean }[];
  recommended?: boolean;
};

export const PLAN_MARKETING: PlanMarketing[] = [
  {
    slug: "preview",
    categoryHeadline: "Preview access",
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
    categoryHeadline: "Gaming",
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
    categoryHeadline: "Gaming + electronics",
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
    categoryHeadline: "Every category",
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

/** Category labels on the plan cards that are live today. "Everything in …" rows are roll-ups. */
const LIVE_CATEGORY_LABELS = new Set(["Gaming consoles", "Gaming consoles (preview)"]);

/** True when a plan-card category label names a category that is not available yet. */
export function isPlannedCategoryLabel(label: string): boolean {
  return !LIVE_CATEGORY_LABELS.has(label) && !label.startsWith("Everything in");
}

export function getPlanMarketing(slug: string): PlanMarketing | undefined {
  return PLAN_MARKETING.find((p) => p.slug === slug);
}

/**
 * Category access by plan for the detailed comparison. Mirrors `plan_categories` in
 * supabase/migrations/20261204000300_reference_data.sql (Elite includes all categories).
 * "preview" = limited access, "full" = full access, null = not included.
 */
export const CATEGORY_ACCESS_MATRIX: {
  label: string;
  planned: boolean;
  access: Record<PlanSlug, "full" | "preview" | null>;
}[] = [
  {
    label: "Gaming consoles",
    planned: false,
    access: { preview: "preview", starter: "full", pro: "full", elite: "full" },
  },
  {
    label: "Video games & gaming accessories",
    planned: true,
    access: { preview: null, starter: "full", pro: "full", elite: "full" },
  },
  {
    label: "Smartphones, tablets, laptops & desktops",
    planned: true,
    access: { preview: null, starter: null, pro: "full", elite: "full" },
  },
  {
    label: "Computer components & audio",
    planned: true,
    access: { preview: null, starter: null, pro: "full", elite: "full" },
  },
  {
    label: "Power tools, cameras, collectibles & appliances",
    planned: true,
    access: { preview: null, starter: null, pro: null, elite: "full" },
  },
  {
    label: "All future categories",
    planned: true,
    access: { preview: null, starter: null, pro: null, elite: "full" },
  },
];
