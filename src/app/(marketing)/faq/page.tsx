import type { Metadata } from "next";
import { FaqList, FinalCta } from "@/components/marketing/blocks";
import { PageIntro, Section } from "@/components/marketing/section";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Arbivo.",
};

export default function FaqPage() {
  return (
    <>
      <PageIntro
        title="Frequently asked questions"
        description="Straight answers about what Arbivo does today and what's coming."
      />
      <Section title="General">
        <FaqList />
      </Section>
      <FinalCta />
    </>
  );
}
