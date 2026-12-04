import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { PLAN_MARKETING } from "@/config/plans";
import { FEATURES } from "@/lib/entitlements/features";

const seed = readFileSync(
  join(__dirname, "../../supabase/migrations/20261204000300_reference_data.sql"),
  "utf8",
);

/** Extracts `('slug', 'Name', '...', price, limit, includesAll, array[...]` rows from the seed. */
function parsePlanRows() {
  const re =
    /\('([a-z]+)',\s*'([^']+)',\s*'[^']*',\s*(\d+),\s*(\d+),\s*(true|false),\s*array\[([^\]]*)\]/g;
  return [...seed.matchAll(re)].map((m) => ({
    slug: m[1],
    name: m[2],
    price: Number(m[3]),
    limit: Number(m[4]),
    features: [...m[6].matchAll(/'([a-z_]+)'/g)].map((f) => f[1]),
  }));
}

describe("plan configuration", () => {
  const rows = parsePlanRows();

  it("seed migration defines the same plans as the marketing config", () => {
    expect(rows.map((r) => r.slug)).toEqual(PLAN_MARKETING.map((p) => p.slug));
  });

  it.each(PLAN_MARKETING.map((p) => [p.slug, p] as const))(
    "%s fallback values match the database seed",
    (slug, plan) => {
      const row = rows.find((r) => r.slug === slug)!;
      expect(row.name).toBe(plan.name);
      expect(row.price).toBe(plan.defaultMonthlyPriceCents);
      expect(row.limit).toBe(plan.defaultMonthlyAnalysisLimit);
      expect(row.features).toEqual(plan.defaultFeatures);
    },
  );

  it("every feature key in the seed is known to the application", () => {
    for (const row of rows) {
      for (const f of row.features) expect(Object.keys(FEATURES)).toContain(f);
    }
  });

  it("exactly one plan is recommended", () => {
    expect(PLAN_MARKETING.filter((p) => p.recommended)).toHaveLength(1);
  });
});
