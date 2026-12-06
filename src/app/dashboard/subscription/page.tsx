import type { Metadata } from "next";
import { Suspense } from "react";
import { Check, Clock, Info } from "lucide-react";
import { CategoryAccessList } from "@/components/dashboard/category-access-list";
import { PageHeader, PanelSkeleton } from "@/components/dashboard/page-parts";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { getPlanMarketing, isPlannedCategoryLabel } from "@/config/plans";
import { getPublicPlans } from "@/lib/data/catalog";
import { FEATURES, isFeatureKey } from "@/lib/entitlements/features";
import { remainingAnalyses, usagePercent } from "@/lib/entitlements/rules";
import { getMyEntitlements } from "@/lib/entitlements/service";
import { formatDate } from "@/lib/format";
import { formatCents } from "@/lib/money";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Subscription" };

export default function SubscriptionPage() {
  return (
    <>
      <PageHeader title="Subscription" description="Your plan, usage and category access." />
      <Alert variant="info" className="mb-6">
        <Info aria-hidden />
        <p>
          Paid plans are not on sale yet. Payments will be handled securely by Stripe when they
          launch; until then every account uses the free Preview plan.
        </p>
      </Alert>
      <Suspense
        fallback={
          <div className="grid gap-6 lg:grid-cols-2">
            <PanelSkeleton />
            <PanelSkeleton />
          </div>
        }
      >
        <CurrentPlan />
      </Suspense>
      <h3 className="mt-10 mb-4 text-lg font-semibold">Compare plans</h3>
      <Suspense fallback={<PanelSkeleton className="h-96" />}>
        <PlanComparison />
      </Suspense>
    </>
  );
}

async function CurrentPlan() {
  const e = await getMyEntitlements();
  const features = e.plan.features.filter(isFeatureKey);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div>
            <CardDescription>Current plan</CardDescription>
            <CardTitle className="mt-1 text-2xl">{e.plan.name}</CardTitle>
          </div>
          <Badge variant={e.subscription?.status === "past_due" ? "warning" : "positive"}>
            {e.subscription?.status === "past_due" ? "Payment issue" : "Active"}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-5">
          <p className="text-sm text-muted-foreground">
            {e.plan.monthly_price_cents === 0
              ? "Free — no payment method on file."
              : `${formatCents(e.plan.monthly_price_cents, e.plan.currency)} per month`}
            {e.subscription?.current_period_end &&
              ` · Renews ${formatDate(e.subscription.current_period_end)}`}
          </p>
          <div>
            <div className="flex justify-between text-sm">
              <span>Analyses this month</span>
              <span className="tabular">
                {e.usage.analyses_used} / {e.usage.analyses_limit}
              </span>
            </div>
            <Progress className="mt-2" value={usagePercent(e)} label="Monthly analysis usage" />
            <p className="mt-2 text-xs text-muted-foreground">
              {remainingAnalyses(e)} remaining · resets {formatDate(e.usage.period_end)} (UTC)
            </p>
          </div>
          <div>
            <p className="text-sm font-medium">Included features</p>
            <ul className="mt-2 grid gap-1.5 text-sm">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  {FEATURES[f].status === "available" ? (
                    <Check className="size-4 text-primary" aria-hidden />
                  ) : (
                    <Clock className="size-4 text-muted-foreground" aria-hidden />
                  )}
                  <span className={FEATURES[f].status === "planned" ? "text-muted-foreground" : ""}>
                    {FEATURES[f].label}
                    {FEATURES[f].status === "planned" && " (coming later)"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Category access</CardTitle>
          <CardDescription>Locked categories unlock with higher plans.</CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryAccessList entitlements={e} />
        </CardContent>
      </Card>
    </div>
  );
}

async function PlanComparison() {
  const [{ plans }, e] = await Promise.all([getPublicPlans(), getMyEntitlements()]);
  return (
    <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {plans.map((plan) => {
        const current = plan.slug === e.plan.slug;
        const copy = getPlanMarketing(plan.slug);
        return (
          <li
            key={plan.slug}
            className={cn(
              "flex flex-col rounded-xl border bg-card p-5",
              current ? "border-primary/60" : "border-border",
            )}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">{plan.name}</h4>
              {current && <Badge>Current</Badge>}
            </div>
            <p className="mt-3 text-2xl font-semibold tabular">
              {plan.monthly_price_cents === 0
                ? "Free"
                : formatCents(plan.monthly_price_cents, plan.currency)}
              {plan.monthly_price_cents > 0 && (
                <span className="text-sm font-normal text-muted-foreground">/mo</span>
              )}
            </p>
            <p className="mt-1 text-sm text-muted-foreground tabular">
              {plan.monthly_analysis_limit.toLocaleString("en-US")} analyses / month
            </p>
            <ul className="mt-4 grid gap-1.5 text-sm text-muted-foreground">
              {copy?.categories.map((c) => (
                <li key={c}>
                  • {c}
                  {isPlannedCategoryLabel(c) && " (soon)"}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-5">
              {current ? (
                <Button variant="secondary" className="w-full" disabled>
                  Your plan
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
  );
}
