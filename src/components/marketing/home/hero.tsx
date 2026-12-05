import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { calculateProfit } from "@/lib/calculator/profit";
import { formatCents, formatPercent } from "@/lib/money";
import { ConsoleIllustration } from "./console-illustration";
import { ExampleTag } from "./primitives";

/** Illustrative example only — not a real listing or market valuation. */
const FEATURED = {
  name: "PlayStation 5 Slim",
  condition: "Used — good · Disc edition",
  purchasePriceCents: 31_000,
  resalePriceCents: 42_000,
};
const FEATURED_RESULT = calculateProfit({
  purchasePriceCents: FEATURED.purchasePriceCents,
  resalePriceCents: FEATURED.resalePriceCents,
  sellingFeePercent: 13.25,
  fixedFeesCents: 30,
  shippingCents: 1_400,
  repairCents: 0,
  transportCents: 0,
  otherCents: 0,
  desiredProfitCents: 0,
});

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)] bg-[size:56px_56px] opacity-40"
      />
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-4 pt-16 pb-20 sm:px-6 sm:pt-24 sm:pb-28 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden />
            Early access · Gaming consoles first
          </p>
          <h1 className="mt-6 text-5xl leading-[0.98] font-semibold tracking-tighter text-balance sm:text-7xl">
            Find the value <span className="text-primary">others miss.</span>
          </h1>
          <p className="mt-6 max-w-lg text-lg text-pretty text-muted-foreground sm:text-xl">
            Discover undervalued products, analyze their resale potential, and make smarter buying
            decisions. All in one place.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 rounded-full px-7 text-base">
              <Link href="/register">
                Start for free <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-full px-7 text-base"
            >
              <Link href="#how-it-works">See how it works</Link>
            </Button>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">Free Preview plan · No card required</p>
        </div>

        <FeaturedOpportunity />
      </div>
    </section>
  );
}

function FeaturedOpportunity() {
  const r = FEATURED_RESULT;
  return (
    <figure
      className="relative mx-auto w-full max-w-md lg:max-w-none"
      aria-label="Example opportunity with illustrative numbers"
    >
      <div className="rounded-[2rem] border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <ExampleTag>Example opportunity</ExampleTag>
          <span className="text-xs text-muted-foreground">Illustrative prices</span>
        </div>
        <div className="mx-auto mt-2 w-full max-w-[19rem] animate-float">
          <ConsoleIllustration className="h-auto w-full" />
        </div>
        <div className="mt-1">
          <p className="text-lg font-semibold tracking-tight">{FEATURED.name}</p>
          <p className="text-sm text-muted-foreground">{FEATURED.condition}</p>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border p-3.5">
            <dt className="text-xs text-muted-foreground">Purchase price</dt>
            <dd className="mt-1 text-xl font-semibold tabular">
              {formatCents(FEATURED.purchasePriceCents)}
            </dd>
          </div>
          <div className="rounded-2xl border border-border p-3.5">
            <dt className="text-xs text-muted-foreground">Est. resale price</dt>
            <dd className="mt-1 text-xl font-semibold tabular">
              {formatCents(FEATURED.resalePriceCents)}
            </dd>
          </div>
          <div className="col-span-2 flex items-end justify-between rounded-2xl bg-primary p-4 text-primary-foreground">
            <div>
              <dt className="text-xs font-medium opacity-80">Potential net profit</dt>
              <dd className="mt-0.5 text-3xl font-semibold tracking-tight tabular">
                +{formatCents(r.netProfitCents)}
              </dd>
            </div>
            <p className="flex items-center gap-1 text-sm font-semibold tabular">
              <ArrowUpRight className="size-4" aria-hidden />
              {formatPercent(r.roiPercent)} ROI
            </p>
          </div>
        </dl>
        <figcaption className="mt-3 text-xs text-muted-foreground">
          After a 13.25% + $0.30 selling fee and $14 shipping. Not a live listing.
        </figcaption>
      </div>
    </figure>
  );
}
