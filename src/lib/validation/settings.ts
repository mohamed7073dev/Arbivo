import { z } from "zod";
import { displayNameField } from "./auth";
import { optionalMoneyField, percentField } from "./common";

export const profileSchema = z.object({ displayName: displayNameField });

const checkbox = z
  .string()
  .optional()
  .transform((v) => v === "on" || v === "true");

export const preferencesSchema = z.object({
  defaultSellingFeePercent: percentField("Default selling fee"),
  defaultShippingCost: optionalMoneyField("Default shipping cost"),
  defaultDesiredProfit: optionalMoneyField("Default desired profit"),
  currency: z.enum(["USD"], { error: "Only USD is supported right now." }),
  theme: z.enum(["dark", "light", "system"]),
  notifyProductUpdates: checkbox,
  notifyDealAlerts: checkbox,
});
