import { z } from "zod";
import { parseMoneyToCents } from "@/lib/money";

/** A required money field entered as a decimal string, converted to integer cents. */
export const moneyField = (label: string) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .transform((value, ctx) => {
      const cents = parseMoneyToCents(value);
      if (cents === null) {
        ctx.addIssue({
          code: "custom",
          message: `${label} must be a positive amount with up to 2 decimals.`,
        });
        return z.NEVER;
      }
      return cents;
    });

/** An optional money field; empty input becomes 0 cents. */
export const optionalMoneyField = (label: string) =>
  z
    .string()
    .trim()
    .optional()
    .transform((value, ctx) => {
      if (!value) return 0;
      const cents = parseMoneyToCents(value);
      if (cents === null) {
        ctx.addIssue({
          code: "custom",
          message: `${label} must be a positive amount with up to 2 decimals.`,
        });
        return z.NEVER;
      }
      return cents;
    });

/** A percentage between 0 and 100 with up to two decimals (e.g. "13.25"). */
export const percentField = (label: string) =>
  z
    .string()
    .trim()
    .transform((value, ctx) => {
      const cleaned = value.replace(/%$/, "").trim() || "0";
      if (!/^\d{1,3}(\.\d{0,2})?$/.test(cleaned) || Number(cleaned) > 100) {
        ctx.addIssue({
          code: "custom",
          message: `${label} must be between 0 and 100 with up to 2 decimals.`,
        });
        return z.NEVER;
      }
      return Number(cleaned);
    });

export type FieldErrors = Record<string, string[] | undefined>;

/** Standard result shape for form Server Actions consumed by useActionState. */
export type FormState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: FieldErrors;
  /** Submitted values echoed back so forms keep user input after an error (never passwords). */
  fields?: Record<string, string>;
};

export const initialFormState: FormState = { status: "idle" };

/** Converts FormData into a plain object of string values (files are ignored). */
export function formDataToObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string") out[key] = value;
  }
  return out;
}

export function fieldErrorsFrom(error: z.ZodError): FieldErrors {
  return z.flattenError(error).fieldErrors as FieldErrors;
}

/** Submitted values safe to send back to the browser: drops anything password-like. */
export function echoFields(raw: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(raw).filter(([key]) => !/password/i.test(key) && !key.startsWith("$")),
  );
}
