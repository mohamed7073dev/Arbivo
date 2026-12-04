import { BarChart3, Bookmark, Calculator, LayoutDashboard, Search } from "lucide-react";
import { calculateProfit } from "@/lib/calculator/profit";
import { formatCents, formatPercent } from "@/lib/money";
import { DemoLabel } from "./section";

/**
 * Static illustration of the dashboard. All numbers are fictional and labeled as such.
 */
const SAMPLE = [
  { item: "PlayStation 5 Slim", condition: "Used — good", ask: 31_000, est: 39_500 },
  { item: "Nintendo Switch OLED", condition: "Open box", ask: 21_500, est: 28_500 },
  { item: "Xbox Series S", condition: "Used — fair", ask: 19_000, est: 20_500 },
];

// Fictional assumptions: 13.25% + $0.30 marketplace fee, $12 shipping.
const SAMPLE_ROWS = SAMPLE.map((r) => ({
  ...r,
  result: calculateProfit({
    purchasePriceCents: r.ask,
    resalePriceCents: r.est,
    sellingFeePercent: 13.25,
    fixedFeesCents: 30,
    shippingCents: 1_200,
    repairCents: 0,
    transportCents: 0,
    otherCents: 0,
    desiredProfitCents: 0,
  }),
}));
const PROFITABLE = SAMPLE_ROWS.filter((r) => r.result.isProfitable);
const TOTAL_PROFIT = PROFITABLE.reduce((sum, r) => sum + r.result.netProfitCents, 0);

export function DashboardPreview() {
  return (
    <figure
      className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl shadow-black/40"
      aria-label="Illustration of the Arbivo dashboard with demonstration data"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
          <span className="size-2.5 rounded-full bg-border" />
        </div>
        <DemoLabel>Illustration · demonstration data</DemoLabel>
      </div>
      <div className="grid grid-cols-[auto_1fr]">
        <div
          className="hidden w-40 flex-col gap-1 border-r border-border p-3 text-xs text-muted-foreground sm:flex"
          aria-hidden
        >
          {[
            [LayoutDashboard, "Overview"],
            [Search, "Deal Finder"],
            [Calculator, "Analyzer"],
            [Bookmark, "Watchlist"],
            [BarChart3, "Analytics"],
          ].map(([Icon, label], i) => {
            const I = Icon as typeof Search;
            return (
              <span
                key={label as string}
                className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${i === 1 ? "bg-accent text-foreground" : ""}`}
              >
                <I className="size-3.5" /> {label as string}
              </span>
            );
          })}
        </div>
        <div className="min-w-0 p-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              ["Listings reviewed", String(SAMPLE_ROWS.length)],
              ["Profitable", String(PROFITABLE.length)],
              ["Est. profit", formatCents(TOTAL_PROFIT)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg border border-border bg-background/60 p-2.5">
                <p className="text-[10px] text-muted-foreground sm:text-xs">{k}</p>
                <p className="mt-1 text-sm font-semibold tabular sm:text-base">{v}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 overflow-hidden rounded-lg border border-border">
            <table className="w-full text-left text-[11px] sm:text-xs">
              <thead className="bg-muted/60 text-muted-foreground">
                <tr>
                  <th className="px-2.5 py-2 font-medium">Item</th>
                  <th className="hidden px-2.5 py-2 font-medium md:table-cell">Ask</th>
                  <th className="hidden px-2.5 py-2 font-medium md:table-cell">Est. resale</th>
                  <th className="px-2.5 py-2 text-right font-medium">Net profit</th>
                  <th className="px-2.5 py-2 text-right font-medium">ROI</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ROWS.map((r) => {
                  const loss = !r.result.isProfitable;
                  return (
                    <tr key={r.item} className="border-t border-border">
                      <td className="px-2.5 py-2">
                        <span className="block truncate font-medium">{r.item}</span>
                        <span className="text-muted-foreground">{r.condition}</span>
                      </td>
                      <td className="hidden px-2.5 py-2 tabular md:table-cell">
                        {formatCents(r.ask)}
                      </td>
                      <td className="hidden px-2.5 py-2 tabular md:table-cell">
                        {formatCents(r.est)}
                      </td>
                      <td
                        className={`px-2.5 py-2 text-right font-medium tabular ${loss ? "text-negative" : "text-positive"}`}
                      >
                        {formatCents(r.result.netProfitCents)}
                      </td>
                      <td
                        className={`px-2.5 py-2 text-right tabular ${loss ? "text-negative" : "text-positive"}`}
                      >
                        {formatPercent(r.result.roiPercent)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <figcaption className="sr-only">
        Sample dashboard showing fictional listings, estimated resale prices and profit.
      </figcaption>
    </figure>
  );
}
