import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Calculator, LifeBuoy } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-parts";
import { FaqList } from "@/components/marketing/blocks";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "Help & Support" };

export default function HelpPage() {
  return (
    <>
      <PageHeader
        title="Help & Support"
        description="Guides and answers for getting the most out of Arbivo."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <Calculator className="size-5 text-primary" aria-hidden />
            <CardTitle className="mt-2">Using the analyzer</CardTitle>
            <CardDescription>
              Enter what you&apos;d pay and what you expect to sell for. Arbivo subtracts fees and
              costs to show net profit, ROI, margin and your maximum purchase price.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/analyzer" className="text-sm text-primary hover:underline">
              Open the Product Analyzer →
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <BookOpen className="size-5 text-primary" aria-hidden />
            <CardTitle className="mt-2">ROI vs. margin</CardTitle>
            <CardDescription>
              ROI = net profit ÷ money you put in upfront. Margin = net profit ÷ sale price. A good
              deal usually needs both to look healthy.
            </CardDescription>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <LifeBuoy className="size-5 text-primary" aria-hidden />
            <CardTitle className="mt-2">Contact support</CardTitle>
            <CardDescription>
              {siteConfig.supportEmail
                ? `Email us at ${siteConfig.supportEmail}.`
                : "A support address will be published before public launch."}
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
      <h3 className="mt-10 mb-4 text-lg font-semibold">Frequently asked questions</h3>
      <FaqList />
    </>
  );
}
