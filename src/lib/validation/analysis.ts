import { z } from "zod";
import { moneyField, optionalMoneyField, percentField } from "./common";

export const CONDITIONS = [
  { value: "new", label: "New (sealed)" },
  { value: "open_box", label: "Open box" },
  { value: "used_like_new", label: "Used — like new" },
  { value: "used_good", label: "Used — good" },
  { value: "used_fair", label: "Used — fair" },
  { value: "for_parts", label: "For parts / not working" },
] as const;

export type ConditionValue = (typeof CONDITIONS)[number]["value"];

const conditionValues = CONDITIONS.map((c) => c.value) as [ConditionValue, ...ConditionValue[]];

/** Calculator inputs, shared by the live browser preview and the save action. */
export const calculatorInputSchema = z.object({
  purchasePrice: moneyField("Purchase price"),
  resalePrice: moneyField("Estimated resale price"),
  sellingFeePercent: percentField("Selling fee"),
  fixedFees: optionalMoneyField("Fixed selling fees"),
  shipping: optionalMoneyField("Shipping cost"),
  repair: optionalMoneyField("Repair cost"),
  transport: optionalMoneyField("Transportation cost"),
  other: optionalMoneyField("Other expenses"),
  desiredProfit: optionalMoneyField("Desired profit"),
});

export const saveAnalysisSchema = calculatorInputSchema.extend({
  categoryId: z.uuid("Choose a product category."),
  productId: z.union([z.uuid(), z.literal("")]).transform((v) => v || null),
  condition: z.enum(conditionValues, { error: "Choose the item condition." }),
  title: z.string().trim().max(160, "Use at most 160 characters.").optional().default(""),
  notes: z.string().trim().max(2000, "Use at most 2,000 characters.").optional().default(""),
});

export function toProfitInput(v: z.infer<typeof calculatorInputSchema>) {
  return {
    purchasePriceCents: v.purchasePrice,
    resalePriceCents: v.resalePrice,
    sellingFeePercent: v.sellingFeePercent,
    fixedFeesCents: v.fixedFees,
    shippingCents: v.shipping,
    repairCents: v.repair,
    transportCents: v.transport,
    otherCents: v.other,
    desiredProfitCents: v.desiredProfit,
  };
}
