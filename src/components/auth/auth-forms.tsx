"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, resetPassword, signIn, signUp } from "@/lib/auth/actions";
import { initialFormState } from "@/lib/validation/common";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { PasswordInput } from "./password-input";

const PASSWORD_HINT = "At least 8 characters, including a letter and a number.";

export function LoginForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signIn, initialFormState);
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field id="email" label="Email" errors={state.fieldErrors?.email}>
        {(aria) => (
          <Input
            {...aria}
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state.fields?.email}
            required
          />
        )}
      </Field>
      <Field id="password" label="Password" errors={state.fieldErrors?.password}>
        {(aria) => (
          <PasswordInput {...aria} name="password" autoComplete="current-password" required />
        )}
      </Field>
      <div className="-mt-1 text-right">
        <Link href="/forgot-password" className="text-sm text-primary hover:underline">
          Forgot password?
        </Link>
      </div>
      <SubmitButton className="w-full" pendingLabel="Signing in…">
        Sign in
      </SubmitButton>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(signUp, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="displayName" label="Name" errors={state.fieldErrors?.displayName}>
        {(aria) => (
          <Input
            {...aria}
            name="displayName"
            autoComplete="name"
            maxLength={80}
            defaultValue={state.fields?.displayName}
            required
          />
        )}
      </Field>
      <Field id="email" label="Email" errors={state.fieldErrors?.email}>
        {(aria) => (
          <Input
            {...aria}
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state.fields?.email}
            required
          />
        )}
      </Field>
      <Field
        id="password"
        label="Password"
        hint={PASSWORD_HINT}
        errors={state.fieldErrors?.password}
      >
        {(aria) => <PasswordInput {...aria} name="password" autoComplete="new-password" required />}
      </Field>
      <Field
        id="confirmPassword"
        label="Confirm password"
        errors={state.fieldErrors?.confirmPassword}
      >
        {(aria) => (
          <PasswordInput {...aria} name="confirmPassword" autoComplete="new-password" required />
        )}
      </Field>
      <SubmitButton className="w-full" pendingLabel="Creating account…">
        Create free account
      </SubmitButton>
      <p className="text-center text-xs text-muted-foreground">
        By creating an account you agree to the{" "}
        <Link href="/terms" className="underline hover:text-foreground">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/privacy" className="underline hover:text-foreground">
          Privacy Policy
        </Link>{" "}
        (drafts).
      </p>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(requestPasswordReset, initialFormState);
  if (state.status === "success") return <FormMessage state={state} />;
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormMessage state={state} />
      <Field id="email" label="Email" errors={state.fieldErrors?.email}>
        {(aria) => (
          <Input
            {...aria}
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state.fields?.email}
            required
          />
        )}
      </Field>
      <SubmitButton className="w-full" pendingLabel="Sending…">
        Send reset link
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resetPassword, initialFormState);
  return (
    <form action={action} className="grid gap-4" noValidate>
      <FormMessage state={state} />
      <Field
        id="password"
        label="New password"
        hint={PASSWORD_HINT}
        errors={state.fieldErrors?.password}
      >
        {(aria) => <PasswordInput {...aria} name="password" autoComplete="new-password" required />}
      </Field>
      <Field
        id="confirmPassword"
        label="Confirm new password"
        errors={state.fieldErrors?.confirmPassword}
      >
        {(aria) => (
          <PasswordInput {...aria} name="confirmPassword" autoComplete="new-password" required />
        )}
      </Field>
      <SubmitButton className="w-full" pendingLabel="Updating…">
        Update password
      </SubmitButton>
    </form>
  );
}
