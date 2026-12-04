"use server";

import { revalidatePath } from "next/cache";
import { authErrorMessage } from "@/lib/auth/errors";
import { requireUserClient } from "@/lib/auth/dal";
import { changePasswordSchema } from "@/lib/validation/auth";
import {
  echoFields,
  fieldErrorsFrom,
  formDataToObject,
  type FormState,
} from "@/lib/validation/common";
import { preferencesSchema, profileSchema } from "@/lib/validation/settings";

const INVALID = "Please fix the highlighted fields.";

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, supabase } = await requireUserClient("/dashboard/settings");
  const raw = formDataToObject(formData);
  const fields = echoFields(raw);
  const parsed = profileSchema.safeParse(raw);
  if (!parsed.success)
    return {
      status: "error",
      message: INVALID,
      fieldErrors: fieldErrorsFrom(parsed.error),
      fields,
    };

  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.displayName })
    .eq("id", user.id);
  if (error) return { status: "error", message: "Could not update your profile.", fields };

  revalidatePath("/dashboard", "layout");
  return { status: "success", message: "Profile updated." };
}

export async function updatePreferences(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, supabase } = await requireUserClient("/dashboard/settings");
  const raw = formDataToObject(formData);
  const fields = echoFields(raw);
  const parsed = preferencesSchema.safeParse(raw);
  if (!parsed.success)
    return {
      status: "error",
      message: INVALID,
      fieldErrors: fieldErrorsFrom(parsed.error),
      fields,
    };
  const p = parsed.data;

  const values = {
    default_selling_fee_percent: p.defaultSellingFeePercent,
    default_shipping_cost_cents: p.defaultShippingCost,
    default_desired_profit_cents: p.defaultDesiredProfit,
    currency: p.currency,
    theme: p.theme,
    notification_preferences: {
      product_updates: p.notifyProductUpdates,
      deal_alerts: p.notifyDealAlerts,
    },
  };
  // The row is created at signup. Update it; insert only if it is somehow missing.
  // (An upsert would also try to update user_id, which users are not allowed to change.)
  const { data: updated, error } = await supabase
    .from("user_preferences")
    .update(values)
    .eq("user_id", user.id)
    .select("user_id");
  let failed = Boolean(error);
  if (!error && (!updated || updated.length === 0)) {
    const { error: insertError } = await supabase
      .from("user_preferences")
      .insert({ user_id: user.id, ...values });
    failed = Boolean(insertError);
  }
  if (failed) return { status: "error", message: "Could not save your preferences.", fields };

  revalidatePath("/dashboard", "layout");
  return { status: "success", message: "Preferences saved." };
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const { user, supabase } = await requireUserClient("/dashboard/settings");
  const parsed = changePasswordSchema.safeParse(formDataToObject(formData));
  if (!parsed.success)
    return { status: "error", message: INVALID, fieldErrors: fieldErrorsFrom(parsed.error) };
  if (!user.email) return { status: "error", message: "Your account has no email address." };

  // Re-verify the current password before allowing a change.
  const { error: verifyError } = await supabase.auth.signInWithPassword({
    email: user.email,
    password: parsed.data.currentPassword,
  });
  if (verifyError) {
    return {
      status: "error",
      message:
        verifyError.code === "invalid_credentials"
          ? "Your current password is incorrect."
          : authErrorMessage(verifyError.code),
      fieldErrors:
        verifyError.code === "invalid_credentials"
          ? { currentPassword: ["Incorrect password."] }
          : undefined,
    };
  }

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error)
    return {
      status: "error",
      message: authErrorMessage(error.code, "Could not change your password."),
    };
  return { status: "success", message: "Password changed." };
}
