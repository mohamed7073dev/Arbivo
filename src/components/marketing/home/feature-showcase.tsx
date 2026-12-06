import { Gamepad2, Search, SlidersHorizontal } from "lucide-react";
import { calculateProfit } from "@/lib/calculator/profit";
import { formatCents, formatPercent } from "@/lib/money";
import { cn } from "@/lib/utils";
import { Band, Eyebrow, ExampleTag, PreviewWindow, StatusPill } from "./primitives";
import { Reveal } from "../reveal";

/** Shared, clearly fictional assumptions for the previews on this page. */
const FEE = { sellingFeePercent: 13.25, fixedFeesCents: 30 };
const profitOf = (buy: number, sell: number, shipping = 1_400) =>
  calculateProfit({
    purchasePriceCents: buy,
    resalePriceCents: sell,
    ...FEE,
    shippingCents: shipping,
    repairCents: 0,
    transportCents: 0,
    otherCents: 0,
    desiredProfitCents: 0,
  });

export function FeatureShowcase() {
  return (
    <Band
      id="features"
      tone="light"
      eyebrow="What Arbivo does"
      title="Everything you need for your next flip."
    >
      <div className="grid gap-24 sm:gap-32">
        <ShowcaseRow
          step="01"
          kicker="Discover"
          title="Find opportunities faster."
          description="A feed of products listed below what they typically resell for, filtered to the categories you know best."
          status="planned"
          visual={<DiscoverFeed />}
        />
        <ShowcaseRow
          step="02"
          kicker="Understand"
          title="Know what it's worth."
          description="Resale estimates built on sold-price history, with a range and a confidence level instead of a single guess."
          status="planned"
          visual={<PriceIntel />}
          reverse
        />
        <ShowcaseRow
          step="03"
          kicker="Analyze"
          title="Know your profit before you buy."
          description="Fees, shipping, repairs and travel come off the top, so you see the money you keep and the most you should pay."
          status="available"
          visual={<ProfitBreakdown />}
        />
      </div>
    </Band>
  );
}

function ShowcaseRow({
  step,
  kicker,
  title,
  description,
  status,
  visual,
  reverse,
}: {
  step: string;
  kicker: string;
  title: string;
  description: string;
  status: "available" | "planned";
  visual: React.ReactNode;
  reverse?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <Reveal className={cn(reverse && "lg:order-2")}>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-muted-foreground tabular">{step}</span>
          <span className="h-px w-10 bg-border" aria-hidden />
          <Eyebrow className="text-foreground">{kicker}</Eyebrow>
        </div>
        <h3 className="mt-5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {title}
        </h3>
        <p className="mt-4 max-w-md text-lg text-pretty text-muted-foreground">{description}</p>
        <div className="mt-6">
          <StatusPill status={status} />
        </div>
      </Reveal>
      <Reveal delay={120} className={cn(reverse && "lg:order-1")}>
        {visual}
      </Reveal>
    </div>
  );
}

const FEED = [
  { name: "PlayStation 5 Slim", meta: "Used — good · 4 mi", buy: 31_000, sell: 42_000 },
  { name: "Nintendo Switch OLED", meta: "Open box · 9 mi", buy: 19_500, sell: 27_000 },
  { name: "Steam Deck 512GB", meta: "Used — like new · 12 mi", buy: 29_000, sell: 36_500 },
  { name: "Xbox Series S", meta: "Used — fair · 3 mi", buy: 17_500, sell: 19_500 },
].map((item) => ({ ...item, result: profitOf(item.buy, item.sell) }));

function DiscoverFeed() {
  return (
    <PreviewWindow title="Deal feed · Gaming consoles" label={<ExampleTag>Demo</ExampleTag>}>
      <div className="flex gap-2">
        <div className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-border px-3 text-xs text-muted-foreground">
          <Search className="size-3.5" aria-hidden /> Search consoles…
        </div>
        <div className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground">
          <SlidersHorizontal className="size-3.5" aria-hidden />
        </div>
      </div>
      <ul className="mt-3 grid min-w-0 gap-2">
        {FEED.map((item, i) => {
          const good = item.result.netProfitCents > 2_000;
          return (
            <li
              key={item.name}
              className={cn(
                "flex min-w-0 items-center gap-3 rounded-xl border border-border p-3",
                i === 0 && "border-primary/50 bg-primary/5",
              )}
            >
              <span
                className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"
                aria-hidden
              >
                <Gamepad2 className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.meta} · ask {formatCents(item.buy)}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular",
                  good ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {item.result.netProfitCents >= 0 ? "+" : ""}
                {formatCents(item.result.netProfitCents)}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Fictional listings for illustration. Deal discovery is in development.
      </p>
    </PreviewWindow>
  );
}

/** Illustrative weekly median sold prices in dollars (fictional). */
const HISTORY = [452, 446, 448, 439, 441, 433, 430, 434, 426, 422, 425, 420];

function PriceIntel() {
  const w = 320;
  const h = 130;
  const min = 400;
  const max = 460;
  const x = (i: number) => (i / (HISTORY.length - 1)) * w;
  const y = (v: number) => h - ((v - min) / (max - min)) * h;
  const line = HISTORY.map(
    (v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`,
  ).join(" ");
  const area = `${line} L${w},${h} L0,${h} Z`;
  const bandTop = y(432);
  const bandBottom = y(408);

  return (
    <PreviewWindow title="Price intelligence" label={<ExampleTag>Illustrative</ExampleTag>}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium">PlayStation 5 Slim · Used</p>
          <p className="text-xs text-muted-foreground">Median sold price, last 12 weeks</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tracking-tight tabular">$420</p>
          <p className="text-xs text-muted-foreground tabular">Range $408 – $432</p>
        </div>
      </div>
      <svg
        viewBox={`0 0 ${w} ${h + 6}`}
        className="mt-4 h-auto w-full overflow-visible"
        role="img"
        aria-label="Illustrative chart: median sold price easing from about $452 to $420 over twelve weeks"
      >
        <defs>
          <linearGradient id="arb-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--primary)" stopOpacity="0.28" />
            <stop offset="1" stopColor="var(--primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((f) => (
          <line
            key={f}
            x1="0"
            x2={w}
            y1={h * f}
            y2={h * f}
            stroke="var(--border)"
            strokeDasharray="3 4"
          />
        ))}
        <rect
          x="0"
          y={bandTop}
          width={w}
          height={bandBottom - bandTop}
          fill="var(--primary)"
          opacity="0.08"
        />
        <path d={area} fill="url(#arb-area)" />
        <path
          d={line}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx={x(HISTORY.length - 1)} cy={y(420)} r="5" fill="var(--primary)" />
        <circle cx={x(HISTORY.length - 1)} cy={y(420)} r="10" fill="var(--primary)" opacity="0.2" />
      </svg>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[
          ["Estimate", "$420"],
          ["Sold (30d)", "38"],
          ["Confidence", "Medium"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-border p-2.5">
            <p className="text-[11px] text-muted-foreground">{k}</p>
            <p className="mt-0.5 text-sm font-semibold tabular">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Fictional data. Price intelligence is planned and will use licensed sold-price data.
      </p>
    </PreviewWindow>
  );
}

const BREAKDOWN_INPUT = {
  purchasePriceCents: 31_000,
  resalePriceCents: 42_000,
  ...FEE,
  shippingCents: 1_400,
  repairCents: 1_200,
  transportCents: 600,
  otherCents: 0,
  desiredProfitCents: 4_000,
};
const BREAKDOWN = calculateProfit(BREAKDOWN_INPUT);

function ProfitBreakdown() {
  const r = BREAKDOWN;
  const i = BREAKDOWN_INPUT;
  const parts = [
    { label: "Purchase price", cents: i.purchasePriceCents, className: "bg-foreground/80" },
    { label: "Selling fees", cents: r.sellingFeesCents, className: "bg-foreground/45" },
    {
      label: "Shipping, repairs & travel",
      cents: i.shippingCents + i.repairCents + i.transportCents,
      className: "bg-foreground/25",
    },
    { label: "Net profit", cents: r.netProfitCents, className: "bg-primary" },
  ];
  return (
    <PreviewWindow title="Profit analysis" label={<ExampleTag>Example inputs</ExampleTag>}>
      <p className="text-xs text-muted-foreground">Sale price</p>
      <p className="text-2xl font-semibold tracking-tight tabular">{formatCents(r.revenueCents)}</p>
      <div className="mt-4 flex h-3 overflow-hidden rounded-full" aria-hidden>
        {parts.map((p) => (
          <span
            key={p.label}
            className={p.className}
            style={{ width: `${(Math.max(p.cents, 0) / r.revenueCents) * 100}%` }}
          />
        ))}
      </div>
      <dl className="mt-4 divide-y divide-border text-sm">
        {parts.slice(0, 3).map((p) => (
          <div key={p.label} className="flex items-center justify-between gap-4 py-2.5">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <span className={cn("size-2.5 rounded-full", p.className)} aria-hidden />
              {p.label}
            </dt>
            <dd className="tabular">−{formatCents(p.cents)}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 pt-3">
          <dt className="flex items-center gap-2 font-medium">
            <span className="size-2.5 rounded-full bg-primary" aria-hidden />
            Net profit
          </dt>
          <dd className="text-xl font-semibold text-positive tabular">
            {formatCents(r.netProfitCents)}
          </dd>
        </div>
      </dl>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-border p-2.5">
          <p className="text-[11px] text-muted-foreground">ROI</p>
          <p className="text-sm font-semibold tabular">{formatPercent(r.roiPercent)}</p>
        </div>
        <div className="rounded-lg border border-border p-2.5">
          <p className="text-[11px] text-muted-foreground">Max buy for $40 profit</p>
          <p className="text-sm font-semibold tabular">{formatCents(r.maxPurchasePriceCents)}</p>
        </div>
      </div>
    </PreviewWindow>
  );
}
