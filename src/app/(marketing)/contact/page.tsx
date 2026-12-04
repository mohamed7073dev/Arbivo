import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageSquare } from "lucide-react";
import { PageIntro, Section } from "@/components/marketing/section";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Contact", description: "Contact the Arbivo team." };

export default function ContactPage() {
  return (
    <>
      <PageIntro title="Contact" description="Questions, feedback or partnership enquiries." />
      <Section title="Get in touch">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-6">
            <Mail className="size-5 text-primary" aria-hidden />
            <h3 className="mt-3 font-medium">Email</h3>
            {siteConfig.supportEmail ? (
              <a
                href={`mailto:${siteConfig.supportEmail}`}
                className="mt-1 block text-sm text-primary hover:underline"
              >
                {siteConfig.supportEmail}
              </a>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                A support email address will be published before public launch.
              </p>
            )}
          </div>
          <div className="rounded-xl border border-border bg-card p-6">
            <MessageSquare className="size-5 text-primary" aria-hidden />
            <h3 className="mt-3 font-medium">Common questions</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Many answers are already in our{" "}
              <Link href="/faq" className="text-primary hover:underline">
                FAQ
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
