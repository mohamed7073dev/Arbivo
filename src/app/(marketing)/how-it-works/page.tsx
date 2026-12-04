import type { Metadata } from "next";
import { AnalysisDemo } from "@/components/marketing/analysis-demo";
import { FinalCta, HowItWorksSteps } from "@/components/marketing/blocks";
import { PageIntro, Section } from "@/components/marketing/section";

export const metadata: Metadata = {
  title: "How It Works",
  description: "How Arbivo helps you evaluate resale opportunities.",
};

export default function HowItWorksPage() {
  return (
    <>
      <PageIntro
        title="How It Works"
        description="From spotting an item to knowing exactly what you'll earn."
      />
      <Section title="The resale discovery process">
        <HowItWorksSteps />
      </Section>
      <Section
        title="How the numbers are calculated"
        description="Net profit = resale price − purchase price − selling fees − shipping, repair, transportation and other costs. ROI divides net profit by your upfront investment; margin divides it by the sale price."
        className="border-t border-border"
      >
        <AnalysisDemo />
      </Section>
      <Section
        title="Where the data will come from"
        description="Arbivo will only use marketplace and pricing data from providers whose access permissions and commercial usage rights have been reviewed. We do not scrape restricted platforms."
        className="border-t border-border"
      >
        <p className="max-w-2xl text-sm text-muted-foreground">
          Until automated pricing launches, you enter resale estimates yourself. Results are only as
          accurate as those estimates.
        </p>
      </Section>
      <FinalCta />
    </>
  );
}
