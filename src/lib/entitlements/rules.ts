import type { FeatureKey } from "./features";
import type { AccessLevel, Entitlements } from "./schema";

/** Pure helpers over an Entitlements object (unit-tested; no I/O). */

export function categoryAccess(e: Entitlements, categoryId: string): AccessLevel | null {
  return e.categories.find((c) => c.category_id === categoryId)?.access_level ?? null;
}

export function hasFeature(e: Entitlements, feature: FeatureKey): boolean {
  return e.plan.features.includes(feature);
}

export function remainingAnalyses(e: Entitlements): number {
  return Math.max(0, e.usage.analyses_limit - e.usage.analyses_used);
}

export function usagePercent(e: Entitlements): number {
  if (e.usage.analyses_limit <= 0) return 100;
  return Math.min(100, Math.round((e.usage.analyses_used / e.usage.analyses_limit) * 100));
}
