import { roundHalfAwayFromZero } from "@/lib/money";

/**
 * Manual resale profit calculator — pure business logic shared by the browser
 * (live preview) and the server (authoritative values when saving).
 *
 * All money values are integer cents. `sellingFeePercent` is a percentage
 * (e.g. 13.25 means 13.25%) with at most two decimals.
 *
 * Definitions (see docs/ARCHITECTURE.md → "Profit calculator"):
 *   revenue               = estimated resale price
 *   percentageFees        = revenue × sellingFeePercent / 100
 *   sellingFees           = percentageFees + fixedFees
 *   upfrontCosts          = repair + transportation + other   (paid before the sale)
 *   upfrontInvestment     = purchase price + upfrontCosts
 *   additionalExpenses    = shipping + upfrontCosts
 *   totalExpenses         = sellingFees + additionalExpenses  (everything except the purchase price)
 *   netProfit             = revenue − purchase price − totalExpenses
 *   ROI %                 = netProfit / upfrontInvestment × 100   (return on the cash you put in)
 *   profit margin %       = netProfit / revenue × 100             (share of the sale price you keep)
 *   maxPurchasePrice      = revenue − sellingFees − additionalExpenses − desiredProfit
 *   breakEvenResalePrice  = smallest price where netProfit ≥ 0
 */
export type ProfitInput = {
  purchasePriceCents: number;
  resalePriceCents: number;
  sellingFeePercent: number;
  fixedFeesCents: number;
  shippingCents: number;
  repairCents: number;
  transportCents: number;
  otherCents: number;
  desiredProfitCents: number;
};

export type ProfitResult = {
  revenueCents: number;
  percentageFeesCents: number;
  sellingFeesCents: number;
  upfrontInvestmentCents: number;
  additionalExpensesCents: number;
  totalExpensesCents: number;
  netProfitCents: number;
  /** null when upfront investment is zero (ROI is undefined). */
  roiPercent: number | null;
  /** null when revenue is zero (margin is undefined). */
  marginPercent: number | null;
  /** May be negative: meaning the desired profit is not achievable at this resale price. */
  maxPurchasePriceCents: number;
  /** null when fees are 100% or more (no resale price can break even). */
  breakEvenResalePriceCents: number | null;
  isProfitable: boolean;
};

/** Percent values are expressed with two decimals; convert to integer hundredths of a percent. */
function percentToHundredths(percent: number): number {
  return Math.round(percent * 100);
}

function feeOn(amountCents: number, feeHundredths: number): number {
  // amount × (hundredths / 10000) using integer math, rounded half away from zero.
  return roundHalfAwayFromZero((amountCents * feeHundredths) / 10_000);
}

function roundPercent(value: number): number {
  return Math.round(value * 100) / 100;
}

export function assertValidProfitInput(input: ProfitInput): void {
  const moneyFields: (keyof ProfitInput)[] = [
    "purchasePriceCents",
    "resalePriceCents",
    "fixedFeesCents",
    "shippingCents",
    "repairCents",
    "transportCents",
    "otherCents",
    "desiredProfitCents",
  ];
  for (const field of moneyFields) {
    const value = input[field];
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new RangeError(`${field} must be a non-negative integer number of cents`);
    }
  }
  const pct = input.sellingFeePercent;
  if (!Number.isFinite(pct) || pct < 0 || pct > 100) {
    throw new RangeError("sellingFeePercent must be between 0 and 100");
  }
}

export function calculateProfit(input: ProfitInput): ProfitResult {
  assertValidProfitInput(input);

  const feeHundredths = percentToHundredths(input.sellingFeePercent);
  const revenue = input.resalePriceCents;
  const percentageFees = feeOn(revenue, feeHundredths);
  const sellingFees = percentageFees + input.fixedFeesCents;

  const upfrontCosts = input.repairCents + input.transportCents + input.otherCents;
  const upfrontInvestment = input.purchasePriceCents + upfrontCosts;
  const additionalExpenses = input.shippingCents + upfrontCosts;
  const totalExpenses = sellingFees + additionalExpenses;

  const netProfit = revenue - input.purchasePriceCents - totalExpenses;

  const roiPercent =
    upfrontInvestment > 0 ? roundPercent((netProfit / upfrontInvestment) * 100) : null;
  const marginPercent = revenue > 0 ? roundPercent((netProfit / revenue) * 100) : null;

  const maxPurchasePrice = revenue - sellingFees - additionalExpenses - input.desiredProfitCents;

  return {
    revenueCents: revenue,
    percentageFeesCents: percentageFees,
    sellingFeesCents: sellingFees,
    upfrontInvestmentCents: upfrontInvestment,
    additionalExpensesCents: additionalExpenses,
    totalExpensesCents: totalExpenses,
    netProfitCents: netProfit,
    roiPercent,
    marginPercent,
    maxPurchasePriceCents: maxPurchasePrice,
    breakEvenResalePriceCents: breakEvenResalePrice(input, feeHundredths),
    isProfitable: netProfit > 0,
  };
}

/**
 * Smallest resale price R (in cents) where R − fee(R) − fixed − purchase − additional ≥ 0.
 * Solves the linear equation, then corrects for per-cent rounding of the percentage fee.
 */
function breakEvenResalePrice(input: ProfitInput, feeHundredths: number): number | null {
  if (feeHundredths >= 10_000) return null;
  const costs =
    input.purchasePriceCents +
    input.fixedFeesCents +
    input.shippingCents +
    input.repairCents +
    input.transportCents +
    input.otherCents;
  if (costs === 0) return 0;

  const net = (price: number) => price - feeOn(price, feeHundredths) - costs;
  let price = Math.ceil((costs * 10_000) / (10_000 - feeHundredths));
  // Rounding of the fee can shift the exact answer by a cent either way.
  while (price > 0 && net(price - 1) >= 0) price -= 1;
  while (net(price) < 0) price += 1;
  return price;
}
