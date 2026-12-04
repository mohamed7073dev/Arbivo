"use server";

import { redirect } from "next/navigation";
import { getSiteUrl } from "@/lib/env";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";
import {
  echoFields,
  fieldErrorsFrom,
  formDataToObject,
  type FormState,
} from "@/lib/validation/common";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";
import { NOT_CONFIGURED_MESSAGE, authErrorMessage } from "./errors";

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formDataToObject(formData);
  const fields = echoFields(raw);
  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      fields,
    };
  }
  const supabase = await createClient();
  if (!supabase) return { status: "error", message: NOT_CONFIGURED_MESSAGE, fields };

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error)
    return {
      status: "error",
      message: authErrorMessage(error.code, "Could not sign you in."),
      fields,
    };

  redirect(safeRedirectPath(parsed.data.next));
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formDataToObject(formData);
  const fields = echoFields(raw);
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      fields,
    };
  }
  const supabase = await createClient();
  if (!supabase) return { status: "error", message: NOT_CONFIGURED_MESSAGE, fields };

  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${getSiteUrl()}/auth/callback?next=/dashboard`,
      data: { display_name: parsed.data.displayName },
    },
  });
  if (error)
    return {
      status: "error",
      message: authErrorMessage(error.code, "Could not create your account."),
      fields,
    };

  // If email confirmation is disabled in Supabase, the user is signed in immediately.
  if (data.session) redirect("/dashboard");

  // Same response whether or not the email already exists (prevents account enumeration).
  return {
    status: "success",
    message: `We sent a verification link to ${parsed.data.email}. Open it to activate your account.`,
  };
}

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const raw = formDataToObject(formData);
  const fields = echoFields(raw);
  const parsed = forgotPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      fields,
    };
  }
  const supabase = await createClient();
  if (!supabase) return { status: "error", message: NOT_CONFIGURED_MESSAGE, fields };

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${getSiteUrl()}/auth/callback?next=/reset-password`,
  });
  if (error?.code === "over_email_send_rate_limit" || error?.code === "over_request_rate_limit") {
    return { status: "error", message: authErrorMessage(error.code), fields };
  }
  // Always report success so the form can't be used to discover registered emails.
  return {
    status: "success",
    message: "If an account exists for that email, a password reset link is on its way.",
  };
}

export async function resetPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = formDataToObject(formData);
  const fields = echoFields(raw);
  const parsed = resetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error),
      fields,
    };
  }
  const supabase = await createClient();
  if (!supabase) return { status: "error", message: NOT_CONFIGURED_MESSAGE, fields };

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) {
    return { status: "error", message: "Your reset link has expired. Please request a new one." };
  }
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error)
    return {
      status: "error",
      message: authErrorMessage(error.code, "Could not update your password."),
    };

  redirect("/dashboard?notice=password-updated");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/login");
}
