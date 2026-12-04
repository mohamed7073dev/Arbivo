import { describe, expect, it } from "vitest";
import { categoryAccess, hasFeature, remainingAnalyses, usagePercent } from "./rules";
import { entitlementsSchema, type Entitlements } from "./schema";

const CAT = "11111111-1111-4111-8111-111111111111";
const OTHER = "22222222-2222-4222-8222-222222222222";

function make(used: number, limit: number): Entitlements {
  return entitlementsSchema.parse({
    plan: {
      id: "33333333-3333-4333-8333-333333333333",
      slug: "preview",
      name: "Preview",
      monthly_price_cents: 0,
      currency: "USD",
      monthly_analysis_limit: limit,
      includes_all_categories: false,
      features: ["profit_calculator", "saved_analyses"],
    },
    subscription: null,
    usage: {
      analyses_used: used,
      analyses_limit: limit,
      period_start: "2026-12-01T00:00:00Z",
      period_end: "2027-01-01T00:00:00Z",
    },
    categories: [{ category_id: CAT, access_level: "preview" }],
  });
}

describe("entitlement rules", () => {
  it("reports category access levels", () => {
    expect(categoryAccess(make(0, 10), CAT)).toBe("preview");
    expect(categoryAccess(make(0, 10), OTHER)).toBeNull();
  });

  it("checks plan features", () => {
    expect(hasFeature(make(0, 10), "profit_calculator")).toBe(true);
    expect(hasFeature(make(0, 10), "watchlist")).toBe(false);
  });

  it("computes remaining analyses and usage", () => {
    expect(remainingAnalyses(make(3, 10))).toBe(7);
    expect(remainingAnalyses(make(12, 10))).toBe(0);
    expect(usagePercent(make(5, 10))).toBe(50);
    expect(usagePercent(make(15, 10))).toBe(100);
    expect(usagePercent(make(0, 0))).toBe(100);
  });

  it("rejects malformed entitlement payloads", () => {
    expect(() => entitlementsSchema.parse({ plan: {} })).toThrow();
  });
});
