import type { Metadata } from "next";
import { PageIntro } from "@/components/marketing/section";
import { LegalDraftNotice } from "../legal-draft";

export const metadata: Metadata = { title: "Privacy Policy (draft)", robots: { index: false } };

export default function PrivacyPage() {
  return (
    <>
      <PageIntro
        title="Privacy Policy"
        description="Draft placeholder — to be reviewed before launch."
      />
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-muted-foreground sm:px-6">
        <LegalDraftNotice />
        <h2 className="text-base font-semibold text-foreground">Outline of topics to be covered</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            What account data Arbivo collects (email address, display name, preferences, saved
            analyses).
          </li>
          <li>
            How data is stored (Supabase-hosted PostgreSQL) and protected (row-level access
            controls, encryption in transit).
          </li>
          <li>Cookies used to keep you signed in.</li>
          <li>
            Third-party processors (hosting, authentication, and — in future — payments and email).
          </li>
          <li>Data retention, account deletion and your rights.</li>
          <li>How to contact us about privacy.</li>
        </ul>
      </div>
    </>
  );
}
