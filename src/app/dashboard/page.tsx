import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  ArrowRight,
  Bookmark,
  Calculator,
  CheckCircle2,
  Circle,
  Compass,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { CategoryAccessList } from "@/components/dashboard/category-access-list";
import {
  EmptyState,
  PanelSkeleton,
  StatCard,
  StatGridSkeleton,
} from "@/components/dashboard/page-parts";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { getAnalysisStats, getProfile, getSavedAnalyses } from "@/lib/data/account";
import { remainingAnalyses, usagePercent } from "@/lib/entitlements/rules";
import { getMyEntitlements } from "@/lib/entitlements/service";
import type { Entitlements } from "@/lib/entitlements/schema";
import { formatDate } from "@/lib/format";
import { formatCents, formatPercent } from "@/lib/money";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <div className="space-y-6">
      <Suspense fallback={<Skeleton className="h-14 w-72" />}>
        <Welcome searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<StatGridSkeleton count={4} />}>
        <Overview />
      </Suspense>
    </div>
  );
}

async function Welcome({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  const [{ displayName }, params] = await Promise.all([getProfile(), searchParams]);
  return (
    <div className="space-y-4">
      {params.notice === "password-updated" && (
        <Alert variant="success">
          <CheckCircle2 aria-hidden />
          <p>Your password has been updated.</p>
        </Alert>
      )}
      <h2 className="text-2xl font-semibold tracking-tight">Welcome, {displayName}</h2>
    </div>
  );
}

/**
 * Progressive disclosure: brand-new accounts see two clear actions and a short
 * checklist; stats and activity appear once there is something to show.
 */
async function Overview() {
  const [e, stats] = await Promise.all([getMyEntitlements(), getAnalysisStats()]);
  if (stats.total === 0) return <FirstRun entitlements={e} />;

  return (
    <div className="space-y-6">
      <p className="-mt-4 text-sm text-muted-foreground">
        Here&apos;s where your reselling activity stands.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Monthly analyses</p>
            <Calculator className="size-4 text-muted-foreground" aria-hidden />
          </div>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular">
            {e.usage.analyses_used}
            <span className="text-base font-normal text-muted-foreground">
              {" "}
              / {e.usage.analyses_limit}
            </span>
          </p>
          <Progress className="mt-3" value={usagePercent(e)} label="Monthly analysis usage" />
          <p className="mt-2 text-xs text-muted-foreground">
            {remainingAnalyses(e)} remaining this month
          </p>
        </div>
        <StatCard
          label="Saved opportunities"
          icon={Bookmark}
          value={stats.total}
          hint={`${stats.profitableCount} with an estimated profit`}
        />
        <StatCard
          label="Potential profit"
          icon={TrendingUp}
          value={formatCents(stats.potentialProfitCents)}
          tone={stats.potentialProfitCents > 0 ? "positive" : undefined}
          hint="Sum of positive estimates in saved analyses"
        />
        <StatCard
          label="Current plan"
          icon={Sparkles}
          value={e.plan.name}
          hint={`${e.categories.length} categor${e.categories.length === 1 ? "y" : "ies"} unlocked`}
        />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Suspense fallback={<PanelSkeleton />}>
          <RecentActivity />
        </Suspense>
        <Suspense fallback={<PanelSkeleton />}>
          <PlanPanel />
        </Suspense>
      </div>
    </div>
  );
}

function FirstRun({ entitlements: e }: { entitlements: Entitlements }) {
  const steps = [
    { label: "Create your Arbivo account", done: true },
    { label: "Run your first profit analysis", href: "/dashboard/analyzer" },
    { label: "Save it so you can compare deals later", href: "/dashboard/analyzer" },
    { label: "See which categories your plan includes", href: "/dashboard/subscription" },
  ];
  return (
    <div className="space-y-6">
      <p className="-mt-4 text-sm text-muted-foreground">
        Let&apos;s find your first flip. Start with one of these:
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href="/dashboard/analyzer"
          className="group flex flex-col rounded-2xl bg-primary p-6 text-primary-foreground transition-colors hover:bg-primary-hover"
        >
          <Calculator className="size-6" aria-hidden />
          <span className="mt-8 text-xl font-semibold tracking-tight">Analyze a product</span>
          <span className="mt-1 text-sm opacity-80">
            Check the real profit on a console before you buy. Takes under a minute.
          </span>
          <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold">
            Open the analyzer
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
        <Link
          href="/dashboard/deals"
          className="group flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:bg-accent"
        >
          <Compass className="size-6 text-primary" aria-hidden />
          <span className="mt-8 text-xl font-semibold tracking-tight">
            Explore supported opportunities
          </span>
          <span className="mt-1 text-sm text-muted-foreground">
            Gaming consoles are supported today. Preview how deal discovery will work (demonstration
            data).
          </span>
          <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold">
            Take a look
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Getting started</CardTitle>
            <CardDescription>Optional — a quick tour of the essentials.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="grid gap-1">
              {steps.map((step) => (
                <li key={step.label}>
                  {step.href ? (
                    <Link
                      href={step.href}
                      className="flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-accent"
                    >
                      <Circle className="size-4 text-muted-foreground" aria-hidden />
                      <span className="flex-1">{step.label}</span>
                      <ArrowRight className="size-4 text-muted-foreground" aria-hidden />
                    </Link>
                  ) : (
                    <p className="flex items-center gap-3 px-2 py-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="size-4 text-primary" aria-hidden />
                      <span className="line-through">{step.label}</span>
                      <span className="sr-only">(done)</span>
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
        <div className="rounded-xl border border-border bg-card p-5 text-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium">{e.plan.name} plan</p>
            <Badge variant="neutral">{remainingAnalyses(e)} analyses left</Badge>
          </div>
          <p className="mt-2 text-muted-foreground">
            You can save up to {e.usage.analyses_limit} analyses each month. More categories and
            tools — watchlists, alerts, inventory — are on the way.
          </p>
          <Button asChild variant="link" className="mt-1 h-auto px-0">
            <Link href="/dashboard/subscription">View plan details</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

async function RecentActivity() {
  const { items } = await getSavedAnalyses({ pageSize: 5 });
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>Your latest saved analyses.</CardDescription>
        </div>
        {items.length > 0 && (
          <Button asChild variant="ghost" size="sm">
            <Link href="/dashboard/analyzer/saved">
              View all <ArrowRight />
            </Link>
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState
            icon={Calculator}
            title="No analyses yet"
            description="Run your first profit analysis to see it here."
            action={
              <Button asChild>
                <Link href="/dashboard/analyzer">Analyze a product</Link>
              </Button>
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {items.map((a) => {
              const profit = Number(a.estimated_profit_cents);
              return (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{a.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(a.created_at)}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-medium tabular ${profit > 0 ? "text-positive" : profit < 0 ? "text-negative" : ""}`}
                    >
                      {formatCents(profit)}
                    </p>
                    <p className="text-xs text-muted-foreground tabular">
                      ROI {formatPercent(a.roi_percent === null ? null : Number(a.roi_percent))}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

async function PlanPanel() {
  const e = await getMyEntitlements();
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div>
          <CardTitle>Your categories</CardTitle>
          <CardDescription>Included in your {e.plan.name} plan.</CardDescription>
        </div>
        <Badge>{e.plan.name}</Badge>
      </CardHeader>
      <CardContent>
        <CategoryAccessList entitlements={e} compact />
        {e.plan.slug !== "elite" && (
          <div className="mt-4 rounded-lg border border-border bg-background/60 p-4">
            <p className="text-sm font-medium">Unlock more categories</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Starter, Pro and Elite plans add categories and higher limits. Paid plans launch soon.
            </p>
            <Button asChild variant="secondary" size="sm" className="mt-3">
              <Link href="/dashboard/subscription">Compare plans</Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
