import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Calculator, ChevronLeft, ChevronRight } from "lucide-react";
import { DeleteAnalysisButton } from "@/components/analyzer/delete-analysis-button";
import { EmptyState, PageHeader, PanelSkeleton } from "@/components/dashboard/page-parts";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getSavedAnalyses } from "@/lib/data/account";
import { formatDate } from "@/lib/format";
import { formatCents, formatPercent } from "@/lib/money";
import { CONDITIONS } from "@/lib/validation/analysis";

export const metadata: Metadata = { title: "Saved Analyses" };

const PAGE_SIZE = 20;

export default function SavedAnalysesPage({
  searchParams,
}: PageProps<"/dashboard/analyzer/saved">) {
  return (
    <>
      <PageHeader
        title="Saved analyses"
        description="Every saved analysis counts toward your monthly limit. Deleting one does not restore usage."
        actions={
          <Button asChild>
            <Link href="/dashboard/analyzer">
              <Calculator /> New analysis
            </Link>
          </Button>
        }
      />
      <Suspense fallback={<PanelSkeleton className="h-96" />}>
        <SavedList searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function SavedList({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard/analyzer/saved">["searchParams"];
}) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(String(params.page ?? "1"), 10) || 1);
  const { items, total } = await getSavedAnalyses({ page, pageSize: PAGE_SIZE });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (total === 0) {
    return (
      <EmptyState
        icon={Calculator}
        title="No saved analyses"
        description="Use the Product Analyzer to evaluate a deal and save it here."
        action={
          <Button asChild>
            <Link href="/dashboard/analyzer">Open Product Analyzer</Link>
          </Button>
        }
      />
    );
  }

  return (
    <Card>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Item</TableHead>
            <TableHead className="hidden md:table-cell">Saved</TableHead>
            <TableHead className="text-right">Purchase</TableHead>
            <TableHead className="hidden text-right sm:table-cell">Est. resale</TableHead>
            <TableHead className="text-right">Net profit</TableHead>
            <TableHead className="hidden text-right lg:table-cell">ROI</TableHead>
            <TableHead className="hidden text-right lg:table-cell">Margin</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((a) => {
            const profit = Number(a.estimated_profit_cents);
            return (
              <TableRow key={a.id}>
                <TableCell className="max-w-[14rem] whitespace-normal">
                  <p className="font-medium">{a.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {CONDITIONS.find((c) => c.value === a.condition)?.label}
                  </p>
                </TableCell>
                <TableCell className="hidden text-muted-foreground md:table-cell">
                  {formatDate(a.created_at)}
                </TableCell>
                <TableCell className="text-right tabular">
                  {formatCents(Number(a.purchase_price_cents))}
                </TableCell>
                <TableCell className="hidden text-right tabular sm:table-cell">
                  {formatCents(Number(a.estimated_resale_price_cents))}
                </TableCell>
                <TableCell
                  className={`text-right font-medium tabular ${profit > 0 ? "text-positive" : profit < 0 ? "text-negative" : ""}`}
                >
                  {formatCents(profit)}
                </TableCell>
                <TableCell className="hidden text-right tabular lg:table-cell">
                  {formatPercent(a.roi_percent === null ? null : Number(a.roi_percent))}
                </TableCell>
                <TableCell className="hidden text-right tabular lg:table-cell">
                  {formatPercent(a.margin_percent === null ? null : Number(a.margin_percent))}
                </TableCell>
                <TableCell className="text-right">
                  <DeleteAnalysisButton id={a.id} title={a.title} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {pages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-between border-t border-border px-4 py-3 text-sm"
        >
          <span className="text-muted-foreground">
            Page {page} of {pages} · {total} total
          </span>
          <span className="flex gap-2">
            <Button asChild variant="secondary" size="sm" aria-disabled={page <= 1}>
              <Link
                href={`?page=${page - 1}`}
                aria-label="Previous page"
                tabIndex={page <= 1 ? -1 : undefined}
              >
                <ChevronLeft />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="sm" aria-disabled={page >= pages}>
              <Link
                href={`?page=${page + 1}`}
                aria-label="Next page"
                tabIndex={page >= pages ? -1 : undefined}
              >
                <ChevronRight />
              </Link>
            </Button>
          </span>
        </nav>
      )}
    </Card>
  );
}
