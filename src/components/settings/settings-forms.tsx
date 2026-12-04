"use client";

import { useActionState } from "react";
import { PasswordInput } from "@/components/auth/password-input";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input, NativeSelect } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { changePassword, updatePreferences, updateProfile } from "@/lib/settings/actions";
import { initialFormState } from "@/lib/validation/common";

export function ProfileForm({ displayName, email }: { displayName: string; email: string | null }) {
  const [state, action] = useActionState(updateProfile, initialFormState);
  return (
    <form action={action} className="grid gap-4 sm:max-w-md">
      <FormMessage state={state} />
      <Field id="displayName" label="Display name" errors={state.fieldErrors?.displayName}>
        {(aria) => (
          <Input
            {...aria}
            name="displayName"
            defaultValue={state.fields?.displayName ?? displayName}
            maxLength={80}
            autoComplete="name"
            required
          />
        )}
      </Field>
      <Field
        id="email"
        label="Email address"
        hint="Email changes will be supported in a later release."
      >
        {(aria) => <Input {...aria} value={email ?? ""} readOnly disabled />}
      </Field>
      <div>
        <SubmitButton pendingLabel="Saving…">Save profile</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, initialFormState);
  return (
    <form action={action} className="grid gap-4 sm:max-w-md">
      <FormMessage state={state} />
      <Field
        id="currentPassword"
        label="Current password"
        errors={state.fieldErrors?.currentPassword}
      >
        {(aria) => (
          <PasswordInput
            {...aria}
            name="currentPassword"
            autoComplete="current-password"
            required
          />
        )}
      </Field>
      <Field
        id="password"
        label="New password"
        hint="At least 8 characters, including a letter and a number."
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
      <div>
        <SubmitButton pendingLabel="Updating…">Change password</SubmitButton>
      </div>
    </form>
  );
}

export type PreferenceDefaults = {
  defaultSellingFeePercent: string;
  defaultShippingCost: string;
  defaultDesiredProfit: string;
  currency: "USD";
  theme: "dark" | "light" | "system";
  notifyProductUpdates: boolean;
  notifyDealAlerts: boolean;
};

export function PreferencesForm({ defaults }: { defaults: PreferenceDefaults }) {
  const [state, action] = useActionState(updatePreferences, initialFormState);
  const err = (k: string) => state.fieldErrors?.[k];
  return (
    <form action={action} className="grid gap-6">
      <FormMessage state={state} />
      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="mb-3 text-sm font-medium">Calculator defaults</legend>
        <Field
          id="defaultSellingFeePercent"
          label="Selling fee (%)"
          errors={err("defaultSellingFeePercent")}
        >
          {(aria) => (
            <Input
              {...aria}
              name="defaultSellingFeePercent"
              inputMode="decimal"
              defaultValue={
                state.fields?.defaultSellingFeePercent ?? defaults.defaultSellingFeePercent
              }
              className="tabular"
            />
          )}
        </Field>
        <Field
          id="defaultShippingCost"
          label="Shipping cost ($)"
          errors={err("defaultShippingCost")}
        >
          {(aria) => (
            <Input
              {...aria}
              name="defaultShippingCost"
              inputMode="decimal"
              defaultValue={state.fields?.defaultShippingCost ?? defaults.defaultShippingCost}
              placeholder="0.00"
              className="tabular"
            />
          )}
        </Field>
        <Field
          id="defaultDesiredProfit"
          label="Desired profit ($)"
          errors={err("defaultDesiredProfit")}
        >
          {(aria) => (
            <Input
              {...aria}
              name="defaultDesiredProfit"
              inputMode="decimal"
              defaultValue={state.fields?.defaultDesiredProfit ?? defaults.defaultDesiredProfit}
              placeholder="0.00"
              className="tabular"
            />
          )}
        </Field>
        <p className="text-xs text-muted-foreground sm:col-span-3">
          These values pre-fill the Product Analyzer. Fee rates vary by marketplace — check your
          marketplace&apos;s current fee schedule.
        </p>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-medium">Display</legend>
        <Field
          id="currency"
          label="Currency"
          hint="Only USD is supported right now."
          errors={err("currency")}
        >
          {(aria) => (
            <NativeSelect {...aria} name="currency" defaultValue={defaults.currency}>
              <option value="USD">USD — US dollar</option>
            </NativeSelect>
          )}
        </Field>
        <Field
          id="theme"
          label="Theme"
          hint="Arbivo currently uses the dark theme only. Your choice is saved for later."
          errors={err("theme")}
        >
          {(aria) => (
            <NativeSelect {...aria} name="theme" defaultValue={defaults.theme}>
              <option value="dark">Dark</option>
              <option value="light">Light (coming later)</option>
              <option value="system">Match system (coming later)</option>
            </NativeSelect>
          )}
        </Field>
      </fieldset>

      <fieldset className="grid gap-3">
        <legend className="mb-1 text-sm font-medium">Email notifications</legend>
        <p className="text-xs text-muted-foreground">
          Arbivo does not send notification emails yet. Your choices are saved and will apply once
          notifications launch.
        </p>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="notifyProductUpdates"
            defaultChecked={defaults.notifyProductUpdates}
            className="mt-0.5 size-4 accent-[var(--primary)]"
          />
          <span>
            Product updates
            <span className="block text-xs text-muted-foreground">
              Occasional news about new features.
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="notifyDealAlerts"
            defaultChecked={defaults.notifyDealAlerts}
            className="mt-0.5 size-4 accent-[var(--primary)]"
          />
          <span>
            Deal alerts
            <span className="block text-xs text-muted-foreground">
              Alerts for matching deals (requires Deal Finder).
            </span>
          </span>
        </label>
      </fieldset>

      <div>
        <SubmitButton pendingLabel="Saving…">Save preferences</SubmitButton>
      </div>
    </form>
  );
}
