/**
 * Feature keys that plans can enable (stored in `plans.features` in the database).
 * `status` distinguishes what works today from what is planned, so the UI never
 * advertises unavailable functionality as live.
 */
export const FEATURES = {
  profit_calculator: { label: "Profit calculator", status: "available" },
  saved_analyses: { label: "Saved analyses", status: "available" },
  deal_discovery: { label: "Deal discovery", status: "planned" },
  watchlist: { label: "Watchlist", status: "planned" },
  resale_estimates: { label: "Resale price estimates", status: "planned" },
  advanced_filtering: { label: "Advanced filtering", status: "planned" },
  deal_notifications: { label: "Deal notifications", status: "planned" },
  ai_identification: { label: "AI-assisted product identification", status: "planned" },
  priority_notifications: { label: "Priority deal notifications", status: "planned" },
  advanced_analytics: { label: "Advanced analytics", status: "planned" },
  inventory_management: { label: "Inventory management", status: "planned" },
  profit_tracking: { label: "Profit tracking", status: "planned" },
} as const satisfies Record<string, { label: string; status: "available" | "planned" }>;

export type FeatureKey = keyof typeof FEATURES;

export function isFeatureKey(value: string): value is FeatureKey {
  return Object.prototype.hasOwnProperty.call(FEATURES, value);
}
