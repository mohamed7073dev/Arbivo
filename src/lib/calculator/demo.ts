import { calculateProfit, type ProfitResult } from "@/lib/calculator/profit";
import { calculatorInputSchema, toProfitInput } from "@/lib/validation/analysis";

/**
 * The simplified, sign-up-free profit analyzer on the homepage.
 *
 * It reuses the exact validation schema and calculation used by the Product Analyzer,
 * so the public demo and the saved analyses can never disagree. "Additional expenses"
 * maps to the analyzer's upfront "other" cost (counted in ROI's investment base).
 */
export type DemoValues = {
  purchasePrice: string;
  resalePrice: string;
  sellingFeePercent: string;
  additionalExpenses: string;
};

export type DemoOutcome =
  | { ok: true; result: ProfitResult }
  | { ok: false; errors: Partial<Record<keyof DemoValues, string>> };

/** Clearly illustrative starting values (not market data). */
export const DEMO_DEFAULTS: DemoValues = {
  purchasePrice: "310",
  resalePrice: "420",
  sellingFeePercent: "13.25",
  additionalExpenses: "18",
};

const FIELD_MAP: Record<string, keyof DemoValues> = {
  purchasePrice: "purchasePrice",
  resalePrice: "resalePrice",
  sellingFeePercent: "sellingFeePercent",
  other: "additionalExpenses",
};

export function computeDemo(values: DemoValues): DemoOutcome {
  const parsed = calculatorInputSchema.safeParse({
    purchasePrice: values.purchasePrice,
    resalePrice: values.resalePrice,
    sellingFeePercent: values.sellingFeePercent,
    other: values.additionalExpenses,
  });
  if (!parsed.success) {
    const errors: Partial<Record<keyof DemoValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = FIELD_MAP[String(issue.path[0])];
      if (key && !errors[key]) errors[key] = issue.message;
    }
    return { ok: false, errors };
  }
  return { ok: true, result: calculateProfit(toProfitInput(parsed.data)) };
}
