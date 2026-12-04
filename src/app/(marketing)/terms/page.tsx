import type { Metadata } from "next";
import { PageIntro } from "@/components/marketing/section";
import { LegalDraftNotice } from "../legal-draft";

export const metadata: Metadata = { title: "Terms of Service (draft)", robots: { index: false } };

export default function TermsPage() {
  return (
    <>
      <PageIntro
        title="Terms of Service"
        description="Draft placeholder — to be reviewed before launch."
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-muted-foreground sm:px-6">
        <LegalDraftNotice />
        <h2 className="text-base font-semibold text-foreground">Outline of topics to be covered</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Eligibility and account responsibilities.</li>
          <li>
            Subscription plans, billing, renewals, cancellations and refunds (once payments launch).
          </li>
          <li>Acceptable use, including a prohibition on misuse of marketplace data.</li>
          <li>
            Estimates are informational only and not financial advice; no guarantee of profit.
          </li>
          <li>Limitation of liability and disclaimers.</li>
          <li>Changes to these terms and governing law.</li>
        </ul>
      </div>
    </>
  );
}
