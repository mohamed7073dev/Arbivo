import Link from "next/link";
import { FaqList, FinalCta } from "@/components/marketing/blocks";
import { Capabilities } from "@/components/marketing/home/capabilities";
import { CategoryShowcase } from "@/components/marketing/home/categories";
import { FeatureShowcase } from "@/components/marketing/home/feature-showcase";
import { FeatureStrip } from "@/components/marketing/home/feature-strip";
import { Hero } from "@/components/marketing/home/hero";
import { Band } from "@/components/marketing/home/primitives";
import { ProfitDemo } from "@/components/marketing/home/profit-demo";
import { Steps } from "@/components/marketing/home/steps";
import { PricingTable } from "@/components/marketing/pricing-table";
import { Reveal } from "@/components/marketing/reveal";

/**
 * Homepage, ordered for progressive disclosure:
 * attention → value → capabilities → try it → more features → categories →
 * process → pricing → questions → sign up.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <FeatureStrip />
      <FeatureShowcase />

      <Band
        id="demo"
        eyebrow="Try it now — no account needed"
        title="Don't just take our word for it."
        description="Run the numbers on a console you're considering. This is the same calculator inside Arbivo."
      >
        <Reveal>
          <ProfitDemo />
        </Reveal>
      </Band>

      <Capabilities />
      <CategoryShowcase />
      <Steps />

      <Band
        id="pricing"
        eyebrow="Pricing"
        title="Pick the categories you flip."
        description="Plans differ mainly by category access. Start free and upgrade when paid plans launch."
      >
        <PricingTable />
      </Band>

      <Band id="faq" tone="light" eyebrow="FAQ" title="Questions, answered honestly.">
        <div className="max-w-3xl">
          <FaqList />
          <p className="mt-8 text-sm">
            <Link href="/faq" className="font-medium underline-offset-4 hover:underline">
              More questions →
            </Link>
          </p>
        </div>
      </Band>

      <FinalCta />
    </>
  );
}
