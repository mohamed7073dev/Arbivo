import { z } from "zod";

/** Shape returned by the `public.get_my_entitlements()` database function. */
export const entitlementsSchema = z.object({
  plan: z.object({
    id: z.uuid(),
    slug: z.string(),
    name: z.string(),
    monthly_price_cents: z.number().int(),
    currency: z.string(),
    monthly_analysis_limit: z.number().int(),
    includes_all_categories: z.boolean(),
    features: z.array(z.string()),
  }),
  subscription: z
    .object({
      status: z.string(),
      billing_provider: z.string(),
      current_period_end: z.string().nullable(),
      cancel_at_period_end: z.boolean(),
    })
    .nullable(),
  usage: z.object({
    analyses_used: z.number().int(),
    analyses_limit: z.number().int(),
    period_start: z.string(),
    period_end: z.string(),
  }),
  categories: z.array(
    z.object({
      category_id: z.uuid(),
      access_level: z.enum(["preview", "full"]),
    }),
  ),
});

export type Entitlements = z.infer<typeof entitlementsSchema>;
export type AccessLevel = Entitlements["categories"][number]["access_level"];
