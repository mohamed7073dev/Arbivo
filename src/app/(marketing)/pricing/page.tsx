import type { Metadata } from "next";
import { FaqList, FinalCta } from "@/components/marketing/blocks";
import { PricingTable } from "@/components/marketing/pricing-table";
import { PageIntro, Section } from "@/components/marketing/section";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Arbivo plans: Preview (free), Starter, Pro and Elite.",
};

export default function PricingPage() {
  return (
    <>
      <PageIntro
        title="Pricing"
        description="Start with the free Preview plan. Paid plans unlock more categories and analyses when they launch."
      />
      <Section title="Compare plans">
        <PricingTable />
      </Section>
      <Section title="Pricing questions" className="border-t border-border">
        <FaqList />
      </Section>
      <FinalCta />
    </>
  );
}
