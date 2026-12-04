import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnalysisDemo } from "@/components/marketing/analysis-demo";
import {
  CategoryGrid,
  FaqList,
  FeatureGrid,
  FinalCta,
  HowItWorksSteps,
} from "@/components/marketing/blocks";
import { DashboardPreview } from "@/components/marketing/dashboard-preview";
import { PricingTable } from "@/components/marketing/pricing-table";
import { Section } from "@/components/marketing/section";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 -top-40 h-80 bg-[radial-gradient(ellipse_at_center,color-mix(in_oklab,var(--primary)_14%,transparent),transparent_70%)]"
        />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden />
              Now in early access · Gaming consoles first
            </p>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Find your next profitable flip.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">
              Discover undervalued products, compare resale prices, and make smarter buying
              decisions with Arbivo.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/register">
                  Get Started <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/features">Explore Features</Link>
              </Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">
              Free Preview plan · No card required
            </p>
          </div>
          <DashboardPreview />
        </div>
      </section>

      <Section
        id="analysis"
        eyebrow="Product analysis"
        title="See the real profit before you buy"
        description="Marketplace fees, shipping and repairs add up. Arbivo shows what you actually keep — and the most you should pay."
      >
        <AnalysisDemo />
      </Section>

      <Section
        id="how-it-works"
        eyebrow="How it works"
        title="A repeatable process for every purchase"
        description="Arbivo turns gut-feel buying into a consistent, numbers-first routine."
        className="border-t border-border"
      >
        <HowItWorksSteps />
      </Section>

      <Section
        id="categories"
        eyebrow="Categories"
        title="Starting with gaming consoles"
        description="Arbivo launches with gaming consoles and will expand category by category."
        className="border-t border-border"
      >
        <CategoryGrid />
      </Section>

      <Section
        id="features"
        eyebrow="Features"
        title="Built for resellers"
        description="What works today is marked as available. Everything else is on the roadmap and labeled clearly."
        className="border-t border-border"
      >
        <FeatureGrid />
      </Section>

      <Section
        id="pricing"
        eyebrow="Pricing"
        title="Simple monthly plans"
        description="Start free. Upgrade when paid plans launch."
        className="border-t border-border"
      >
        <PricingTable />
      </Section>

      <Section
        id="faq"
        eyebrow="FAQ"
        title="Questions, answered"
        className="border-t border-border"
      >
        <FaqList limit={5} />
        <p className="mt-4 text-sm">
          <Link href="/faq" className="text-primary hover:underline">
            See all questions →
          </Link>
        </p>
      </Section>

      <FinalCta />
    </>
  );
}
