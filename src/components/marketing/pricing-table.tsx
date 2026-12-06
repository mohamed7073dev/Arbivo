import Link from "next/link";
import { Check, ChevronDown, Clock, Minus } from "lucide-react";
import {
  CATEGORY_ACCESS_MATRIX,
  getPlanMarketing,
  isPlannedCategoryLabel,
  type PlanSlug,
} from "@/config/plans";
import { FEATURES, isFeatureKey } from "@/lib/entitlements/features";
import { getPublicPlans, type PublicPlan } from "@/lib/data/catalog";
import { formatCents } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Plan cards (category access first) plus an optional, collapsed comparison table.
 * Prices, limits and feature lists come from the database (cached).
 */
export async function PricingTable() {
  const { plans } = await getPublicPlans();
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => (
          <PlanCard key={plan.slug} plan={plan} />
        ))}
      </ul>

      <details className="group mt-8 rounded-3xl border border-border [&_summary::-webkit-details-marker]:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl px-6 py-5 font-medium">
          Compare all plan features
          <ChevronDown
            className="size-5 text-muted-foreground transition-transform group-open:rotate-180"
            aria-hidden
          />
        </summary>
        <div className="overflow-x-auto border-t border-border px-2 pb-4 sm:px-6">
          <ComparisonTable plans={plans} />
        </div>
      </details>

      <p className="mt-6 flex items-start gap-2 text-sm text-muted-foreground">
        <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
        Items marked “Soon” are planned and not available yet. Paid plans are not on sale during
        development. No card required.
      </p>
    </div>
  );
}

function PlanCard({ plan }: { plan: PublicPlan }) {
  const copy = getPlanMarketing(plan.slug);
  const recommended = copy?.recommended;
  const isFree = plan.monthly_price_cents === 0;
  return (
    <li
      className={cn(
        "relative flex flex-col rounded-3xl border p-6",
        recommended ? "border-primary bg-card ring-1 ring-primary/40" : "border-border bg-card",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">{plan.name}</h3>
        {recommended && (
          <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
            Recommended
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{copy?.tagline ?? plan.description}</p>

      <p className="mt-6 flex items-baseline gap-1">
        <span className="text-4xl font-semibold tracking-tight tabular">
          {isFree ? "Free" : formatCents(plan.monthly_price_cents, plan.currency)}
        </span>
        {!isFree && <span className="text-sm text-muted-foreground">/month</span>}
      </p>

      <div className="mt-6 rounded-2xl bg-secondary p-4">
        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          Category access
        </p>
        <p className="mt-1 text-lg font-semibold tracking-tight">{copy?.categoryHeadline}</p>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {copy?.categories.map((c) => (
            <li key={c} className="flex gap-2">
              <Check className="mt-0.5 size-3.5 shrink-0 text-foreground" aria-hidden />
              <span>
                {c} {isPlannedCategoryLabel(c) && <SoonTag />}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-4 text-sm tabular">
        <span className="font-semibold">{plan.monthly_analysis_limit.toLocaleString("en-US")}</span>{" "}
        <span className="text-muted-foreground">product analyses / month</span>
      </p>

      <div className="mt-auto pt-6">
        {isFree ? (
          <Button asChild className="w-full rounded-full">
            <Link href="/register">Start for free</Link>
          </Button>
        ) : (
          <Button variant="secondary" className="w-full rounded-full" disabled aria-disabled>
            Available at launch
          </Button>
        )}
      </div>
    </li>
  );
}

function ComparisonTable({ plans }: { plans: PublicPlan[] }) {
  return (
    <table className="w-full min-w-[40rem] text-left text-sm">
      <caption className="sr-only">Detailed comparison of plan features and categories</caption>
      <thead>
        <tr className="border-b border-border">
          <th scope="col" className="py-4 pr-4 font-medium text-muted-foreground">
            Feature
          </th>
          {plans.map((p) => (
            <th key={p.slug} scope="col" className="px-3 py-4 text-center font-semibold">
              {p.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <GroupRow label="Usage" span={plans.length + 1} />
        <tr className="border-b border-border">
          <th scope="row" className="py-3 pr-4 font-normal">
            Product analyses per month
          </th>
          {plans.map((p) => (
            <td key={p.slug} className="px-3 py-3 text-center tabular">
              {p.monthly_analysis_limit.toLocaleString("en-US")}
            </td>
          ))}
        </tr>

        <GroupRow label="Categories" span={plans.length + 1} />
        {CATEGORY_ACCESS_MATRIX.map((row) => (
          <tr key={row.label} className="border-b border-border">
            <th scope="row" className="py-3 pr-4 font-normal">
              {row.label} {row.planned && <SoonTag />}
            </th>
            {plans.map((p) => {
              const access = row.access[p.slug as PlanSlug] ?? null;
              return (
                <td key={p.slug} className="px-3 py-3 text-center">
                  <Cell value={access === "preview" ? "Preview" : access === "full"} />
                </td>
              );
            })}
          </tr>
        ))}

        <GroupRow label="Features" span={plans.length + 1} />
        {Object.entries(FEATURES).map(([key, feature]) => (
          <tr key={key} className="border-b border-border last:border-b-0">
            <th scope="row" className="py-3 pr-4 font-normal">
              {feature.label} {feature.status === "planned" && <SoonTag />}
            </th>
            {plans.map((p) => (
              <td key={p.slug} className="px-3 py-3 text-center">
                <Cell value={p.features.some((f) => isFeatureKey(f) && f === key)} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function GroupRow({ label, span }: { label: string; span: number }) {
  return (
    <tr>
      <th
        scope="colgroup"
        colSpan={span}
        className="pt-6 pb-2 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase"
      >
        {label}
      </th>
    </tr>
  );
}

function Cell({ value }: { value: boolean | string }) {
  if (typeof value === "string")
    return <span className="text-xs font-medium text-muted-foreground">{value}</span>;
  return value ? (
    <>
      <Check className="mx-auto size-4 text-primary" aria-hidden />
      <span className="sr-only">Included</span>
    </>
  ) : (
    <>
      <Minus className="mx-auto size-4 text-muted-foreground/50" aria-hidden />
      <span className="sr-only">Not included</span>
    </>
  );
}

function SoonTag() {
  return (
    <span className="ml-1 rounded-full border border-border px-1.5 py-px text-[10px] text-muted-foreground">
      Soon
    </span>
  );
}
