import Link from "next/link";
import { Check, Clock } from "lucide-react";
import { getPlanMarketing } from "@/config/plans";
import { getPublicPlans } from "@/lib/data/catalog";
import { formatCents } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Pricing comparison. Prices and limits come from the database (cached). */
export async function PricingTable() {
  const { plans } = await getPublicPlans();
  return (
    <div>
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((plan) => {
          const copy = getPlanMarketing(plan.slug);
          const recommended = copy?.recommended;
          const isFree = plan.monthly_price_cents === 0;
          return (
            <li
              key={plan.slug}
              className={cn(
                "flex flex-col rounded-xl border bg-card p-6",
                recommended ? "border-primary/60 ring-1 ring-primary/30" : "border-border",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-semibold">{plan.name}</h3>
                {recommended && <Badge>Most popular</Badge>}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {copy?.tagline ?? plan.description}
              </p>
              <p className="mt-5 flex items-baseline gap-1">
                <span className="text-3xl font-semibold tracking-tight tabular">
                  {isFree ? "Free" : formatCents(plan.monthly_price_cents, plan.currency)}
                </span>
                {!isFree && <span className="text-sm text-muted-foreground">/month</span>}
              </p>
              <p className="mt-1 text-sm text-muted-foreground tabular">
                {plan.monthly_analysis_limit.toLocaleString("en-US")} product analyses / month
              </p>

              <div className="mt-5">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Categories
                </p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {copy?.categories.map((c) => (
                    <li key={c} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-5">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Features
                </p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {copy?.highlights.map((h) => (
                    <li
                      key={h.text}
                      className={cn("flex gap-2", h.planned && "text-muted-foreground")}
                    >
                      {h.planned ? (
                        <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
                      ) : (
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      )}
                      <span>
                        {h.text}
                        {h.planned && <span className="sr-only"> (coming later)</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-auto pt-6">
                {isFree ? (
                  <Button asChild className="w-full">
                    <Link href="/register">Start free</Link>
                  </Button>
                ) : (
                  <Button variant="secondary" className="w-full" disabled aria-disabled>
                    Available at launch
                  </Button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Clock className="size-4" aria-hidden />
        Items marked with a clock are planned and not available yet. Paid plans are not on sale
        during development — no card required.
      </p>
    </div>
  );
}
