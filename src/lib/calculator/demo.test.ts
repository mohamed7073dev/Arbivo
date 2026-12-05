import { describe, expect, it } from "vitest";
import { calculateProfit } from "./profit";
import { DEMO_DEFAULTS, computeDemo } from "./demo";

describe("homepage profit demo", () => {
  it("matches the shared calculator for the default example", () => {
    const outcome = computeDemo(DEMO_DEFAULTS);
    expect(outcome.ok).toBe(true);
    if (!outcome.ok) return;
    const expected = calculateProfit({
      purchasePriceCents: 31_000,
      resalePriceCents: 42_000,
      sellingFeePercent: 13.25,
      fixedFeesCents: 0,
      shippingCents: 0,
      repairCents: 0,
      transportCents: 0,
      otherCents: 1_800,
      desiredProfitCents: 0,
    });
    expect(outcome.result).toEqual(expected);
    // 420 − 55.65 fees − 18 − 310 = 36.35
    expect(outcome.result.netProfitCents).toBe(3_635);
  });

  it("treats empty additional expenses and fee as zero", () => {
    const outcome = computeDemo({
      purchasePrice: "100",
      resalePrice: "150",
      sellingFeePercent: "",
      additionalExpenses: "",
    });
    expect(outcome.ok && outcome.result.netProfitCents).toBe(5_000);
  });

  it("reports field errors with the demo's own field names", () => {
    const outcome = computeDemo({
      purchasePrice: "",
      resalePrice: "abc",
      sellingFeePercent: "120",
      additionalExpenses: "-5",
    });
    expect(outcome.ok).toBe(false);
    if (outcome.ok) return;
    expect(Object.keys(outcome.errors).sort()).toEqual([
      "additionalExpenses",
      "purchasePrice",
      "resalePrice",
      "sellingFeePercent",
    ]);
  });
});
