import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { History } from "lucide-react";
import { ProfitCalculator } from "@/components/analyzer/profit-calculator";
import { PageHeader, PanelSkeleton } from "@/components/dashboard/page-parts";
import { Button } from "@/components/ui/button";
import { getPreferences } from "@/lib/data/account";
import { getCategories, getProducts, leafCategories } from "@/lib/data/catalog";
import { categoryAccess, remainingAnalyses } from "@/lib/entitlements/rules";
import { getMyEntitlements } from "@/lib/entitlements/service";
import { centsToDecimalString } from "@/lib/money";

export const metadata: Metadata = { title: "Product Analyzer" };

export default function AnalyzerPage() {
  return (
    <>
      <PageHeader
        title="Product Analyzer"
        description="Calculate fees, net profit, ROI and the most you should pay — before you buy."
        actions={
          <Button asChild variant="secondary">
            <Link href="/dashboard/analyzer/saved">
              <History /> Saved analyses
            </Link>
          </Button>
        }
      />
      <Suspense
        fallback={
          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <PanelSkeleton className="h-[36rem]" />
            <PanelSkeleton className="h-96" />
          </div>
        }
      >
        <AnalyzerContent />
      </Suspense>
    </>
  );
}

async function AnalyzerContent() {
  const [entitlements, preferences, categories, products] = await Promise.all([
    getMyEntitlements(),
    getPreferences(),
    getCategories(),
    getProducts(),
  ]);

  const calculatorCategories = leafCategories(categories).map((c) => ({
    id: c.id,
    name: c.name,
    availability: c.availability,
    access: categoryAccess(entitlements, c.id),
  }));

  return (
    <ProfitCalculator
      categories={calculatorCategories}
      products={products.map((p) => ({ id: p.id, categoryId: p.category_id, name: p.name }))}
      defaults={{
        sellingFeePercent: String(preferences.default_selling_fee_percent),
        shipping: preferences.default_shipping_cost_cents
          ? centsToDecimalString(preferences.default_shipping_cost_cents)
          : "",
        desiredProfit: preferences.default_desired_profit_cents
          ? centsToDecimalString(preferences.default_desired_profit_cents)
          : "",
      }}
      remaining={remainingAnalyses(entitlements)}
      limit={entitlements.usage.analyses_limit}
    />
  );
}
