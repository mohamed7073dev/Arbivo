"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUserClient } from "@/lib/auth/dal";
import { calculateProfit } from "@/lib/calculator/profit";
import { getCategories, getProducts } from "@/lib/data/catalog";
import { categoryAccess, hasFeature, remainingAnalyses } from "@/lib/entitlements/rules";
import { getMyEntitlements } from "@/lib/entitlements/service";
import { CONDITIONS, saveAnalysisSchema, toProfitInput } from "@/lib/validation/analysis";
import {
  echoFields,
  fieldErrorsFrom,
  formDataToObject,
  type FormState,
} from "@/lib/validation/common";

/** Messages for errors raised by the database enforcement trigger (matched on HINT). */
const DB_HINT_MESSAGES: Record<string, string> = {
  category_locked: "Your plan does not include this category.",
  category_unavailable: "This category is not supported yet.",
  product_category_mismatch: "The selected product does not belong to that category.",
  analysis_limit_reached:
    "You've reached your monthly analysis limit. It resets at the start of next month.",
};

export async function saveAnalysis(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase } = await requireUserClient("/dashboard/analyzer");

  const raw = formDataToObject(formData);
  const fields = echoFields(raw);
  const parsed = saveAnalysisSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      fields,
    };
  }
  const input = parsed.data;

  // Server-side entitlement validation (the database re-checks all of this on insert).
  const [entitlements, categories, products] = await Promise.all([
    getMyEntitlements(),
    getCategories(),
    getProducts(),
  ]);
  if (!hasFeature(entitlements, "saved_analyses")) {
    return { status: "error", message: "Saving analyses is not included in your plan.", fields };
  }
  const category = categories.find((c) => c.id === input.categoryId);
  if (!category || category.availability !== "available") {
    return { status: "error", message: DB_HINT_MESSAGES.category_unavailable, fields };
  }
  if (!categoryAccess(entitlements, category.id)) {
    return { status: "error", message: DB_HINT_MESSAGES.category_locked, fields };
  }
  const product = input.productId ? products.find((p) => p.id === input.productId) : null;
  if (input.productId && (!product || product.category_id !== category.id)) {
    return { status: "error", message: DB_HINT_MESSAGES.product_category_mismatch, fields };
  }
  if (remainingAnalyses(entitlements) <= 0) {
    return { status: "error", message: DB_HINT_MESSAGES.analysis_limit_reached, fields };
  }

  // Results are always recomputed on the server — never trusted from the browser.
  const result = calculateProfit(toProfitInput(input));
  const conditionLabel = CONDITIONS.find((c) => c.value === input.condition)?.label ?? "";
  const title = input.title || `${product?.name ?? category.name} · ${conditionLabel}`;

  const { error } = await supabase.from("saved_analyses").insert({
    category_id: category.id,
    product_id: product?.id ?? null,
    title: title.slice(0, 160),
    condition: input.condition,
    purchase_price_cents: input.purchasePrice,
    estimated_resale_price_cents: input.resalePrice,
    selling_fee_percent: input.sellingFeePercent,
    fixed_fees_cents: input.fixedFees,
    shipping_cents: input.shipping,
    repair_cents: input.repair,
    transport_cents: input.transport,
    other_expenses_cents: input.other,
    desired_profit_cents: input.desiredProfit,
    estimated_fees_cents: result.sellingFeesCents,
    additional_expenses_cents: result.additionalExpensesCents,
    estimated_profit_cents: result.netProfitCents,
    roi_percent: result.roiPercent,
    margin_percent: result.marginPercent,
    max_purchase_price_cents: result.maxPurchasePriceCents,
    break_even_price_cents: result.breakEvenResalePriceCents,
    notes: input.notes || null,
  });
  if (error) {
    const message =
      (error.hint && DB_HINT_MESSAGES[error.hint]) ||
      "Could not save the analysis. Please try again.";
    return { status: "error", message, fields };
  }

  revalidatePath("/dashboard", "layout");
  return { status: "success", message: `Saved “${title}”.` };
}

export async function deleteAnalysis(id: string): Promise<{ ok: boolean; message?: string }> {
  const { user, supabase } = await requireUserClient("/dashboard/analyzer/saved");
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "Invalid analysis." };

  const { error } = await supabase
    .from("saved_analyses")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { ok: false, message: "Could not delete the analysis." };

  revalidatePath("/dashboard", "layout");
  return { ok: true };
}
