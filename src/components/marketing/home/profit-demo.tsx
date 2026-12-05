"use client";

import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { DEMO_PRODUCTS } from "@/config/marketing";
import { DEMO_DEFAULTS, computeDemo, type DemoValues } from "@/lib/calculator/demo";
import type { ProfitResult } from "@/lib/calculator/profit";
import { formatCents, formatPercent } from "@/lib/money";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const FIELDS: {
  key: keyof DemoValues;
  label: string;
  prefix?: string;
  suffix?: string;
  hint?: string;
}[] = [
  { key: "purchasePrice", label: "Purchase price", prefix: "$" },
  { key: "resalePrice", label: "Estimated resale price", prefix: "$", hint: "Your own estimate" },
  { key: "sellingFeePercent", label: "Selling fee", suffix: "%", hint: "Marketplace fee" },
  {
    key: "additionalExpenses",
    label: "Additional expenses",
    prefix: "$",
    hint: "Shipping, repairs, travel",
  },
];

const initial = computeDemo(DEMO_DEFAULTS);
const INITIAL_RESULT = initial.ok ? initial.result : null;

/**
 * Sign-up-free profit analyzer. Uses the same validation and calculation code as the
 * dashboard's Product Analyzer (see lib/calculator/demo.ts). Nothing is stored.
 */
export function ProfitDemo() {
  const id = useId();
  const [product, setProduct] = useState<string>(DEMO_PRODUCTS[0]);
  const [values, setValues] = useState<DemoValues>(DEMO_DEFAULTS);
  const outcome = useMemo(() => computeDemo(values), [values]);
  // Keep the last valid result on screen (dimmed) while the visitor is mid-edit.
  const [lastGood, setLastGood] = useState<ProfitResult | null>(INITIAL_RESULT);

  const update = (next: DemoValues) => {
    setValues(next);
    const o = computeDemo(next);
    if (o.ok) setLastGood(o.result);
  };

  const result = outcome.ok ? outcome.result : lastGood;
  const errors = outcome.ok ? {} : outcome.errors;
  const profitable = (result?.netProfitCents ?? 0) > 0;

  return (
    <div className="grid grid-cols-1 overflow-hidden rounded-[2rem] border border-border bg-card lg:grid-cols-[1.05fr_1fr]">
      <form
        className="grid content-start gap-5 p-6 sm:p-8"
        onSubmit={(e) => e.preventDefault()}
        aria-label="Profit analyzer demo"
      >
        <div className="grid gap-2">
          <Label htmlFor={`${id}-product`}>Product</Label>
          <NativeSelect
            id={`${id}-product`}
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            className="h-11"
          >
            {DEMO_PRODUCTS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {FIELDS.map((f) => {
            const error = errors[f.key];
            const inputId = `${id}-${f.key}`;
            return (
              <div key={f.key} className="grid content-start gap-2">
                <Label htmlFor={inputId}>{f.label}</Label>
                <div className="relative">
                  {f.prefix && (
                    <span className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center text-sm text-muted-foreground">
                      {f.prefix}
                    </span>
                  )}
                  <Input
                    id={inputId}
                    inputMode="decimal"
                    autoComplete="off"
                    value={values[f.key]}
                    onChange={(e) => update({ ...values, [f.key]: e.target.value })}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={`${inputId}-help`}
                    className={cn("h-11 tabular", f.prefix && "pl-7", f.suffix && "pr-8")}
                  />
                  {f.suffix && (
                    <span className="pointer-events-none absolute inset-y-0 right-3.5 grid place-items-center text-sm text-muted-foreground">
                      {f.suffix}
                    </span>
                  )}
                </div>
                <p
                  id={`${inputId}-help`}
                  className={cn("text-xs", error ? "text-negative" : "text-muted-foreground")}
                >
                  {error ?? f.hint ?? " "}
                </p>
              </div>
            );
          })}
        </div>
        <div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => update(DEMO_DEFAULTS)}
            className="-ml-3 text-muted-foreground"
          >
            <RotateCcw /> Reset example
          </Button>
        </div>
      </form>

      <div
        className="flex flex-col justify-between gap-8 border-t border-border bg-background p-6 sm:p-8 lg:border-t-0 lg:border-l"
        aria-live="polite"
      >
        <div className={cn("transition-opacity", !outcome.ok && "opacity-40")}>
          <p className="text-sm text-muted-foreground">
            Estimated net profit · <span className="text-foreground">{product}</span>
          </p>
          <p
            className={cn(
              "mt-2 text-5xl font-semibold tracking-tighter tabular sm:text-6xl",
              profitable ? "text-positive" : result ? "text-negative" : "",
            )}
            data-testid="demo-net-profit"
          >
            {result ? (
              <AnimatedNumber value={result.netProfitCents} format={(c) => formatCents(c)} />
            ) : (
              "—"
            )}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Metric label="ROI" testId="demo-roi">
              {result?.roiPercent !== null && result?.roiPercent !== undefined ? (
                <AnimatedNumber
                  value={Math.round(result.roiPercent * 100)}
                  format={(v) => formatPercent(v / 100)}
                />
              ) : (
                "—"
              )}
            </Metric>
            <Metric label="Selling fees">
              {result ? (
                <AnimatedNumber value={result.sellingFeesCents} format={(c) => formatCents(c)} />
              ) : (
                "—"
              )}
            </Metric>
          </div>
          {!outcome.ok && (
            <p className="mt-4 text-sm text-negative">Check the highlighted fields.</p>
          )}
        </div>

        <div>
          <p className="text-sm text-muted-foreground">
            Like what you see? Save it to your account.
          </p>
          <Button
            asChild
            size="lg"
            className="mt-3 h-12 w-full rounded-full text-base sm:w-auto sm:px-7"
          >
            <Link href="/register">
              Create a free account to save <ArrowRight />
            </Link>
          </Button>
          <p className="mt-3 text-xs text-muted-foreground">
            Estimates only. The resale price is yours to enter — it is not a market valuation.
          </p>
        </div>
      </div>
    </div>
  );
}

function Metric({
  label,
  children,
  testId,
}: {
  label: string;
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <div className="rounded-2xl border border-border p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular" data-testid={testId}>
        {children}
      </p>
    </div>
  );
}
