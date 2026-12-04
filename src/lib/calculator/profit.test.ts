import { describe, expect, it } from "vitest";
import { calculateProfit, type ProfitInput } from "./profit";

const base: ProfitInput = {
  purchasePriceCents: 25_000, // $250.00
  resalePriceCents: 40_000, // $400.00
  sellingFeePercent: 13.25,
  fixedFeesCents: 30, // $0.30
  shippingCents: 1_500, // $15.00
  repairCents: 0,
  transportCents: 500, // $5.00
  otherCents: 0,
  desiredProfitCents: 5_000, // $50.00
};

describe("calculateProfit", () => {
  it("computes a typical profitable flip", () => {
    const r = calculateProfit(base);
    expect(r.revenueCents).toBe(40_000);
    expect(r.percentageFeesCents).toBe(5_300); // 13.25% of $400
    expect(r.sellingFeesCents).toBe(5_330);
    expect(r.upfrontInvestmentCents).toBe(25_500); // purchase + transport
    expect(r.additionalExpensesCents).toBe(2_000); // shipping + transport
    expect(r.totalExpensesCents).toBe(7_330);
    expect(r.netProfitCents).toBe(7_670); // 400 - 250 - 73.30
    expect(r.roiPercent).toBe(30.08); // 76.70 / 255.00
    expect(r.marginPercent).toBe(19.18); // 76.70 / 400.00
    expect(r.maxPurchasePriceCents).toBe(27_670); // 400 - 53.30 - 20 - 50
    expect(r.isProfitable).toBe(true);
  });

  it("distinguishes ROI from profit margin", () => {
    const r = calculateProfit(base);
    expect(r.roiPercent).not.toBe(r.marginPercent);
  });

  it("reports negative profit as a loss", () => {
    const r = calculateProfit({ ...base, purchasePriceCents: 40_000 });
    expect(r.netProfitCents).toBe(-7_330);
    expect(r.isProfitable).toBe(false);
    expect(r.roiPercent).toBeLessThan(0);
    expect(r.marginPercent).toBeLessThan(0);
  });

  it("treats break-even as not profitable", () => {
    const r = calculateProfit({
      ...base,
      sellingFeePercent: 0,
      fixedFeesCents: 0,
      shippingCents: 0,
      transportCents: 0,
      purchasePriceCents: 40_000,
    });
    expect(r.netProfitCents).toBe(0);
    expect(r.isProfitable).toBe(false);
  });

  it("handles all-zero input without dividing by zero", () => {
    const zero: ProfitInput = {
      purchasePriceCents: 0,
      resalePriceCents: 0,
      sellingFeePercent: 0,
      fixedFeesCents: 0,
      shippingCents: 0,
      repairCents: 0,
      transportCents: 0,
      otherCents: 0,
      desiredProfitCents: 0,
    };
    const r = calculateProfit(zero);
    expect(r.netProfitCents).toBe(0);
    expect(r.roiPercent).toBeNull();
    expect(r.marginPercent).toBeNull();
    expect(r.breakEvenResalePriceCents).toBe(0);
    expect(r.maxPurchasePriceCents).toBe(0);
  });

  it("returns null ROI when the item cost nothing", () => {
    const r = calculateProfit({ ...base, purchasePriceCents: 0, transportCents: 0 });
    expect(r.upfrontInvestmentCents).toBe(0);
    expect(r.roiPercent).toBeNull();
    expect(r.marginPercent).not.toBeNull();
  });

  it("returns a negative max purchase price when the target profit is unreachable", () => {
    const r = calculateProfit({ ...base, desiredProfitCents: 50_000 });
    expect(r.maxPurchasePriceCents).toBeLessThan(0);
  });

  it("rounds percentage fees half away from zero at the cent", () => {
    // 10% of $0.05 = 0.5 cents → rounds to 1 cent
    const r = calculateProfit({
      ...base,
      resalePriceCents: 5,
      sellingFeePercent: 10,
      fixedFeesCents: 0,
    });
    expect(r.percentageFeesCents).toBe(1);
  });

  it("handles fractional fee percentages exactly", () => {
    // 12.9% of $1,234.56 = $159.26 (159.25824 → 159.26)
    const r = calculateProfit({
      ...base,
      resalePriceCents: 123_456,
      sellingFeePercent: 12.9,
      fixedFeesCents: 0,
    });
    expect(r.percentageFeesCents).toBe(15_926);
  });

  it("break-even price yields non-negative profit and one cent less does not", () => {
    for (const pct of [0, 3.49, 10, 12.9, 13.25, 15, 33.33, 99.99]) {
      const input = { ...base, sellingFeePercent: pct };
      const be = calculateProfit(input).breakEvenResalePriceCents;
      expect(be).not.toBeNull();
      const at = calculateProfit({ ...input, resalePriceCents: be! }).netProfitCents;
      const below = calculateProfit({ ...input, resalePriceCents: be! - 1 }).netProfitCents;
      expect(at).toBeGreaterThanOrEqual(0);
      expect(below).toBeLessThan(0);
    }
  });

  it("break-even is impossible with 100% fees", () => {
    const r = calculateProfit({ ...base, sellingFeePercent: 100 });
    expect(r.breakEvenResalePriceCents).toBeNull();
  });

  it("buying at the max purchase price yields exactly the desired profit", () => {
    const first = calculateProfit(base);
    const r = calculateProfit({ ...base, purchasePriceCents: first.maxPurchasePriceCents });
    expect(r.netProfitCents).toBe(base.desiredProfitCents);
  });

  it("includes repair, transport and other costs in upfront investment", () => {
    const r = calculateProfit({
      ...base,
      repairCents: 2_000,
      transportCents: 1_000,
      otherCents: 500,
    });
    expect(r.upfrontInvestmentCents).toBe(25_000 + 3_500);
    expect(r.additionalExpensesCents).toBe(1_500 + 3_500);
  });

  it.each([
    ["negative money", { purchasePriceCents: -1 }],
    ["fractional cents", { shippingCents: 1.5 }],
    ["NaN", { resalePriceCents: Number.NaN }],
    ["fee above 100", { sellingFeePercent: 100.01 }],
    ["negative fee", { sellingFeePercent: -1 }],
    ["infinite fee", { sellingFeePercent: Number.POSITIVE_INFINITY }],
  ])("rejects invalid input: %s", (_label, patch) => {
    expect(() => calculateProfit({ ...base, ...patch })).toThrow(RangeError);
  });
});
