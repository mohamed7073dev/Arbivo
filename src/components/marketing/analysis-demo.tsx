import { calculateProfit } from "@/lib/calculator/profit";
import { formatCents, formatPercent } from "@/lib/money";
import { DemoLabel } from "./section";

/** A worked example using the real calculator with clearly fictional inputs. */
const INPUT = {
  purchasePriceCents: 22_000,
  resalePriceCents: 32_000,
  sellingFeePercent: 13.25,
  fixedFeesCents: 30,
  shippingCents: 1_500,
  repairCents: 1_200,
  transportCents: 600,
  otherCents: 0,
  desiredProfitCents: 4_000,
};

export function AnalysisDemo() {
  const r = calculateProfit(INPUT);
  const inputs: [string, string][] = [
    ["Purchase price", formatCents(INPUT.purchasePriceCents)],
    ["Estimated resale price (entered manually)", formatCents(INPUT.resalePriceCents)],
    ["Marketplace fee", `${INPUT.sellingFeePercent}% + ${formatCents(INPUT.fixedFeesCents)}`],
    ["Shipping", formatCents(INPUT.shippingCents)],
    ["Repairs (new controller)", formatCents(INPUT.repairCents)],
    ["Transportation", formatCents(INPUT.transportCents)],
  ];
  const outputs: [string, string, "pos" | "neg" | null][] = [
    ["Selling fees", formatCents(r.sellingFeesCents), null],
    ["Upfront investment", formatCents(r.upfrontInvestmentCents), null],
    ["Net profit", formatCents(r.netProfitCents), r.isProfitable ? "pos" : "neg"],
    ["ROI", formatPercent(r.roiPercent), r.isProfitable ? "pos" : "neg"],
    ["Profit margin", formatPercent(r.marginPercent), null],
    ["Max purchase price for $40 profit", formatCents(r.maxPurchasePriceCents), null],
    [
      "Break-even resale price",
      r.breakEvenResalePriceCents === null ? "—" : formatCents(r.breakEvenResalePriceCents),
      null,
    ],
  ];

  return (
    <div className="grid gap-4 rounded-xl border border-border bg-card p-5 md:grid-cols-2 md:p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold">Example: Nintendo Switch OLED</h3>
          <DemoLabel>Example inputs</DemoLabel>
        </div>
        <dl className="mt-4 divide-y divide-border text-sm">
          {inputs.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="tabular">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="rounded-lg border border-border bg-background/60 p-4">
        <h3 className="text-sm font-medium text-muted-foreground">Calculated by Arbivo</h3>
        <dl className="mt-3 divide-y divide-border text-sm">
          {outputs.map(([k, v, tone]) => (
            <div key={k} className="flex justify-between gap-4 py-2">
              <dt className="text-muted-foreground">{k}</dt>
              <dd
                className={`font-medium tabular ${tone === "pos" ? "text-positive" : tone === "neg" ? "text-negative" : ""}`}
              >
                {v}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          The resale price is your own estimate, not a verified market valuation.
        </p>
      </div>
    </div>
  );
}
