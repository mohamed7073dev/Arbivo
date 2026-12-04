import type { Metadata } from "next";
import { AnalysisDemo } from "@/components/marketing/analysis-demo";
import { CategoryGrid, FeatureGrid, FinalCta } from "@/components/marketing/blocks";
import { PageIntro, Section } from "@/components/marketing/section";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Arbivo's resale profit calculator, saved analyses and upcoming deal discovery tools.",
};

export default function FeaturesPage() {
  return (
    <>
      <PageIntro
        title="Features"
        description="Tools that help resellers buy smarter and sell higher. Each feature is labeled as available now or coming later."
      />
      <Section title="What Arbivo offers">
        <FeatureGrid />
      </Section>
      <Section title="Profit analysis in detail" className="border-t border-border">
        <AnalysisDemo />
      </Section>
      <Section title="Category roadmap" className="border-t border-border">
        <CategoryGrid />
      </Section>
      <FinalCta />
    </>
  );
}
