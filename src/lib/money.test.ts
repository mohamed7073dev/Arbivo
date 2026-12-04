import { describe, expect, it } from "vitest";
import {
  MAX_MONEY_CENTS,
  centsToDecimalString,
  formatCents,
  formatPercent,
  parseMoneyToCents,
  roundHalfAwayFromZero,
} from "./money";

describe("parseMoneyToCents", () => {
  it.each([
    ["0", 0],
    ["0.99", 99],
    ["1", 100],
    ["1.5", 150],
    ["1.50", 150],
    ["1,299.95", 129995],
    ["$20", 2000],
    ["  42.10 ", 4210],
    ["10.", 1000],
  ])("parses %j as %d cents", (input, cents) => {
    expect(parseMoneyToCents(input)).toBe(cents);
  });

  it.each(["", " ", "-1", "1.999", "abc", "1e5", ".5", "1.2.3", "NaN", "Infinity"])(
    "rejects %j",
    (input) => {
      expect(parseMoneyToCents(input)).toBeNull();
    },
  );

  it("rejects values above the maximum", () => {
    expect(parseMoneyToCents("10000000.00")).toBe(MAX_MONEY_CENTS);
    expect(parseMoneyToCents("10000000.01")).toBeNull();
  });
});

describe("formatting", () => {
  it("formats cents as USD", () => {
    expect(formatCents(129950)).toBe("$1,299.50");
    expect(formatCents(0)).toBe("$0.00");
    expect(formatCents(-505)).toBe("-$5.05");
  });

  it("converts cents to decimal strings", () => {
    expect(centsToDecimalString(129950)).toBe("1299.50");
    expect(centsToDecimalString(5)).toBe("0.05");
    expect(centsToDecimalString(-505)).toBe("-5.05");
  });

  it("formats percentages", () => {
    expect(formatPercent(12.3456)).toBe("12.35%");
    expect(formatPercent(null)).toBe("—");
    expect(formatPercent(Number.NaN)).toBe("—");
  });

  it("rounds half away from zero", () => {
    expect(roundHalfAwayFromZero(2.5)).toBe(3);
    expect(roundHalfAwayFromZero(-2.5)).toBe(-3);
    expect(roundHalfAwayFromZero(2.4)).toBe(2);
  });
});
