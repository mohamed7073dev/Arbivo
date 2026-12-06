"use client";

import Link from "next/link";
import { useActionState, useMemo, useState } from "react";
import { AlertTriangle, Info, Lock, RotateCcw } from "lucide-react";
import { saveAnalysis } from "@/lib/analyses/actions";
import { calculateProfit, type ProfitResult } from "@/lib/calculator/profit";
import { formatCents, formatPercent } from "@/lib/money";
import { CONDITIONS, calculatorInputSchema, toProfitInput } from "@/lib/validation/analysis";
import { initialFormState } from "@/lib/validation/common";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { InfoTip } from "@/components/ui/info-tip";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { SubmitButton } from "@/components/ui/submit-button";
import { cn } from "@/lib/utils";

export type CalculatorCategory = {
  id: string;
  name: string;
  availability: "available" | "planned";
  access: "full" | "preview" | null;
};
export type CalculatorProduct = { id: string; categoryId: string; name: string };

type MoneyKey =
  | "purchasePrice"
  | "resalePrice"
  | "fixedFees"
  | "shipping"
  | "repair"
  | "transport"
  | "other"
  | "desiredProfit";

type Values = Record<MoneyKey | "sellingFeePercent", string>;

const EMPTY: Omit<Values, "sellingFeePercent" | "shipping" | "desiredProfit"> = {
  purchasePrice: "",
  resalePrice: "",
  fixedFees: "",
  repair: "",
  transport: "",
  other: "",
};

export function ProfitCalculator({
  categories,
  products,
  defaults,
  remaining,
  limit,
  initial,
}: {
  categories: CalculatorCategory[];
  products: CalculatorProduct[];
  defaults: { sellingFeePercent: string; shipping: string; desiredProfit: string };
  remaining: number;
  limit: number;
  /** Prefill from a Deal Finder listing. Ignored when the product's category isn't usable. */
  initial?: { productId?: string; purchasePrice?: string; title?: string; notes?: string };
}) {
  const usable = categories.filter((c) => c.access && c.availability === "available");
  const initialProduct = products.find((p) => p.id === initial?.productId);
  const initialUsable = initialProduct && usable.some((c) => c.id === initialProduct.categoryId);
  const [categoryId, setCategoryId] = useState(
    initialUsable ? initialProduct.categoryId : (usable[0]?.id ?? ""),
  );
  const [productId, setProductId] = useState(initialUsable ? initialProduct.id : "");
  const [values, setValues] = useState<Values>({
    ...EMPTY,
    ...defaults,
    purchasePrice: initial?.purchasePrice ?? "",
  });
  const [state, action] = useActionState(saveAnalysis, initialFormState);

  const categoryProducts = products.filter((p) => p.categoryId === categoryId);

  const { result, ready } = useMemo((): { result: ProfitResult | null; ready: boolean } => {
    const parsed = calculatorInputSchema.safeParse(values);
    if (!parsed.success) return { result: null, ready: false };
    return { result: calculateProfit(toProfitInput(parsed.data)), ready: true };
  }, [values]);

  const set = (key: keyof Values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  const err = (key: string) => state.fieldErrors?.[key];

  const moneyField = (key: MoneyKey, label: string, hint?: string) => (
    <Field id={key} label={label} hint={hint} errors={err(key)}>
      {(aria) => (
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-sm text-muted-foreground">
            $
          </span>
          <Input
            {...aria}
            name={key}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            className="pl-7 tabular"
            value={values[key]}
            onChange={set(key)}
          />
        </div>
      )}
    </Field>
  );

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_22rem] xl:grid-cols-[1fr_24rem]">
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Product</CardTitle>
            <CardDescription>Choose what you&apos;re evaluating.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field id="categoryId" label="Category" errors={err("categoryId")}>
              {(aria) => (
                <NativeSelect
                  {...aria}
                  name="categoryId"
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setProductId("");
                  }}
                  required
                >
                  {usable.length === 0 && <option value="">No categories available</option>}
                  {categories.map((c) => {
                    const disabled = !c.access || c.availability !== "available";
                    const suffix = !c.access
                      ? " — locked"
                      : c.availability !== "available"
                        ? " — coming later"
                        : c.access === "preview"
                          ? " — preview"
                          : "";
                    return (
                      <option key={c.id} value={c.id} disabled={disabled}>
                        {c.name}
                        {suffix}
                      </option>
                    );
                  })}
                </NativeSelect>
              )}
            </Field>
            <Field id="productId" label="Model" errors={err("productId")}>
              {(aria) => (
                <NativeSelect
                  {...aria}
                  name="productId"
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                >
                  <option value="">Other / not listed</option>
                  {categoryProducts.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field id="condition" label="Condition" errors={err("condition")}>
              {(aria) => (
                <NativeSelect
                  {...aria}
                  name="condition"
                  defaultValue={state.fields?.condition ?? "used_good"}
                  required
                >
                  {CONDITIONS.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </Field>
            <Field id="title" label="Label (optional)" errors={err("title")}>
              {(aria) => (
                <Input
                  {...aria}
                  name="title"
                  maxLength={160}
                  defaultValue={state.status === "error" ? state.fields?.title : initial?.title}
                  placeholder="e.g. Marketplace pickup, Main St"
                />
              )}
            </Field>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground sm:col-span-2">
              <Lock className="size-3.5" aria-hidden />
              Locked categories are available on higher plans.{" "}
              <Link href="/dashboard/subscription" className="text-primary hover:underline">
                Compare plans
              </Link>
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prices</CardTitle>
            <CardDescription>Amounts in USD.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {moneyField("purchasePrice", "Purchase price")}
            {moneyField(
              "resalePrice",
              "Estimated resale price",
              "Your own estimate — not a verified market value.",
            )}
            {moneyField("desiredProfit", "Desired profit", "Used for the maximum purchase price.")}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fees & expenses</CardTitle>
            <CardDescription>Leave blank for $0.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field
              id="sellingFeePercent"
              label="Marketplace fee (%)"
              hint="Percentage of the sale price."
              errors={err("sellingFeePercent")}
            >
              {(aria) => (
                <div className="relative">
                  <Input
                    {...aria}
                    name="sellingFeePercent"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder="0"
                    className="pr-8 tabular"
                    value={values.sellingFeePercent}
                    onChange={set("sellingFeePercent")}
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm text-muted-foreground">
                    %
                  </span>
                </div>
              )}
            </Field>
            {moneyField("fixedFees", "Fixed selling fees", "Per-order or listing fees.")}
            {moneyField("shipping", "Shipping cost")}
            {moneyField("repair", "Repair costs")}
            {moneyField("transport", "Transportation costs", "e.g. fuel for pickup.")}
            {moneyField("other", "Other expenses", "Cleaning, accessories, etc.")}
            <Field
              id="notes"
              label="Notes (optional)"
              className="sm:col-span-2"
              errors={err("notes")}
            >
              {(aria) => (
                <Textarea
                  {...aria}
                  name="notes"
                  maxLength={2000}
                  rows={3}
                  defaultValue={state.status === "error" ? state.fields?.notes : initial?.notes}
                />
              )}
            </Field>
          </CardContent>
        </Card>
      </div>

      <div className="lg:sticky lg:top-22 lg:self-start">
        <ResultsPanel result={result} ready={ready} />
        <div className="mt-4 grid gap-3">
          <FormMessage state={state} />
          {state.status === "success" && (
            <Link href="/dashboard/analyzer/saved" className="text-sm text-primary hover:underline">
              View saved analyses →
            </Link>
          )}
          <SubmitButton
            className="w-full"
            disabled={!ready || remaining <= 0 || !categoryId}
            pendingLabel="Saving…"
          >
            Save analysis
          </SubmitButton>
          <p className="text-center text-xs text-muted-foreground tabular">
            {remaining <= 0
              ? `You've used all ${limit} analyses this month.`
              : `${remaining} of ${limit} saves left this month`}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setValues({ ...EMPTY, ...defaults })}
          >
            <RotateCcw /> Reset values
          </Button>
        </div>
      </div>
    </form>
  );
}

function ResultsPanel({ result, ready }: { result: ProfitResult | null; ready: boolean }) {
  if (!ready || !result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Results</CardTitle>
        </CardHeader>
        <CardContent>
          <Alert variant="info">
            <Info aria-hidden />
            <p>Enter a purchase price and an estimated resale price to see your profit.</p>
          </Alert>
        </CardContent>
      </Card>
    );
  }
  const tone =
    result.netProfitCents > 0 ? "text-positive" : result.netProfitCents < 0 ? "text-negative" : "";
  const rows: [string, string, string?][] = [
    ["Selling fees", formatCents(result.sellingFeesCents)],
    [
      "Total estimated expenses",
      formatCents(result.totalExpensesCents),
      "Selling fees plus shipping, repairs, transportation and other costs.",
    ],
    [
      "Total upfront investment",
      formatCents(result.upfrontInvestmentCents),
      "The cash you put in before the sale: purchase price plus repairs, transportation and other costs.",
    ],
    [
      "ROI",
      formatPercent(result.roiPercent),
      "Return on investment: net profit ÷ upfront investment. Compares what you earn with the cash you put in.",
    ],
    [
      "Profit margin",
      formatPercent(result.marginPercent),
      "Net profit ÷ resale price. The share of the sale price you keep.",
    ],
    [
      "Break-even resale price",
      result.breakEvenResalePriceCents === null
        ? "Not possible"
        : formatCents(result.breakEvenResalePriceCents),
      "The lowest sale price at which you don't lose money, after fees and costs.",
    ],
  ];

  return (
    <Card aria-live="polite">
      <CardHeader>
        <CardTitle>Results</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-lg border border-border bg-background/60 p-4">
          <p className="text-sm text-muted-foreground">Estimated net profit</p>
          <p className={cn("mt-1 text-3xl font-semibold tracking-tight tabular", tone)}>
            {formatCents(result.netProfitCents)}
          </p>
          {result.netProfitCents < 0 && (
            <p className="mt-1 text-xs text-negative">This deal loses money at these numbers.</p>
          )}
        </div>
        <dl className="mt-3 divide-y divide-border text-sm">
          {rows.map(([label, value, hint]) => (
            <div key={label} className="flex items-center justify-between gap-4 py-2.5">
              <dt className="flex items-center gap-1 text-muted-foreground">
                {label}
                {hint && <InfoTip label={label}>{hint}</InfoTip>}
              </dt>
              <dd className="font-medium tabular">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-2 rounded-lg border border-primary/30 bg-primary/5 p-3">
          <p className="flex items-center gap-1 text-xs text-muted-foreground">
            Maximum recommended purchase price
            <InfoTip label="maximum recommended purchase price">
              Resale price minus fees, all costs and your desired profit. Pay more than this and you
              won&apos;t hit your profit target.
            </InfoTip>
          </p>
          <p className="mt-0.5 text-lg font-semibold tabular">
            {result.maxPurchasePriceCents < 0
              ? "Not achievable"
              : formatCents(result.maxPurchasePriceCents)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            To earn your desired profit after all costs.
          </p>
        </div>
        <p className="mt-3 flex gap-2 text-xs text-muted-foreground">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" aria-hidden />
          Estimates use the resale price you entered, which is not a verified market valuation.
        </p>
      </CardContent>
    </Card>
  );
}
