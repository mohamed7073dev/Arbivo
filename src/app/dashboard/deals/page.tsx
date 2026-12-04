import type { Metadata } from "next";
import { Bookmark, Clock, ExternalLink, Filter, MapPin, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-parts";
import { DemoLabel } from "@/components/marketing/section";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, NativeSelect } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { calculateProfit } from "@/lib/calculator/profit";
import { formatCents, formatPercent } from "@/lib/money";

export const metadata: Metadata = { title: "Deal Finder" };

/**
 * DEMONSTRATION ONLY. These cards illustrate the future layout. They are fictional,
 * are not real listings, and link nowhere. No marketplace data is collected.
 */
const DEMO_LISTINGS = [
  {
    title: "PlayStation 5 Slim (disc) with controller",
    marketplace: "Example Marketplace A",
    ask: 32_000,
    est: 40_000,
    condition: "Used — good",
    location: "Sample City, ST",
    posted: "2 hours ago",
    freshness: "Updated 15 min ago",
    confidence: "Medium",
  },
  {
    title: "Nintendo Switch OLED — white",
    marketplace: "Example Marketplace B",
    ask: 20_500,
    est: 26_500,
    condition: "Used — like new",
    location: "Sample Town, ST",
    posted: "5 hours ago",
    freshness: "Updated 1 hr ago",
    confidence: "High",
  },
  {
    title: "Steam Deck 512GB",
    marketplace: "Example Marketplace A",
    ask: 29_000,
    est: 31_000,
    condition: "Used — fair",
    location: "Example Village, ST",
    posted: "1 day ago",
    freshness: "Updated 3 hr ago",
    confidence: "Low",
  },
];

export default function DealFinderPage() {
  return (
    <>
      <PageHeader
        title="Deal Finder"
        description="Discover potentially profitable listings from authorized marketplace sources."
        actions={
          <Badge variant="neutral">
            <Clock aria-hidden /> Coming in Phase 3
          </Badge>
        }
      />
      <Alert variant="warning" className="mb-6">
        <ShieldCheck aria-hidden />
        <div>
          <p className="font-medium">Preview of an upcoming feature</p>
          <p className="mt-1 text-muted-foreground">
            The Deal Finder is not live yet. The listings below are fictional demonstration data,
            not real offers. Arbivo will only show listings from marketplace sources whose access
            permissions and commercial usage rights have been reviewed.
          </p>
        </div>
      </Alert>

      <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
        <Card className="h-fit">
          <CardContent className="grid gap-4 pt-5">
            <p className="flex items-center gap-2 text-sm font-medium">
              <Filter className="size-4" aria-hidden /> Filters
              <span className="ml-auto text-xs font-normal text-muted-foreground">
                Disabled in preview
              </span>
            </p>
            <fieldset disabled className="grid gap-4 opacity-70">
              <div className="grid gap-2">
                <Label htmlFor="f-category">Category</Label>
                <NativeSelect id="f-category">
                  <option>Gaming consoles</option>
                </NativeSelect>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="f-profit">Minimum profit</Label>
                <Input id="f-profit" placeholder="$25" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="f-roi">Minimum ROI</Label>
                <Input id="f-roi" placeholder="15%" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="f-distance">Distance</Label>
                <NativeSelect id="f-distance">
                  <option>Within 25 miles</option>
                </NativeSelect>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="f-fresh">Listing age</Label>
                <NativeSelect id="f-fresh">
                  <option>Last 24 hours</option>
                </NativeSelect>
              </div>
            </fieldset>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Example results</p>
            <DemoLabel>Demonstration data — not real listings</DemoLabel>
          </div>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {DEMO_LISTINGS.map((l) => {
              const r = calculateProfit({
                purchasePriceCents: l.ask,
                resalePriceCents: l.est,
                sellingFeePercent: 13.25,
                fixedFeesCents: 30,
                shippingCents: 1_200,
                repairCents: 0,
                transportCents: 0,
                otherCents: 0,
                desiredProfitCents: 0,
              });
              const tone = r.isProfitable ? "text-positive" : "text-negative";
              return (
                <li
                  key={l.title}
                  className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
                >
                  <div className="relative grid aspect-[16/9] place-items-center border-b border-border bg-muted/50 text-xs text-muted-foreground">
                    Product image
                    <span className="absolute top-2 left-2">
                      <DemoLabel>Demo</DemoLabel>
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <p className="text-xs text-muted-foreground">{l.marketplace}</p>
                    <h3 className="mt-1 text-sm leading-snug font-medium">{l.title}</h3>
                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
                      <div>
                        <dt className="text-muted-foreground">Asking</dt>
                        <dd className="font-medium tabular">{formatCents(l.ask)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Est. resale</dt>
                        <dd className="font-medium tabular">{formatCents(l.est)}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Est. net profit</dt>
                        <dd className={`font-medium tabular ${tone}`}>
                          {formatCents(r.netProfitCents)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">ROI</dt>
                        <dd className={`font-medium tabular ${tone}`}>
                          {formatPercent(r.roiPercent)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Condition</dt>
                        <dd>{l.condition}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Confidence</dt>
                        <dd>{l.confidence}</dd>
                      </div>
                    </dl>
                    <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3" aria-hidden /> {l.location} · {l.posted}
                    </p>
                    <p className="text-xs text-muted-foreground">{l.freshness}</p>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Button variant="secondary" size="sm" disabled>
                        <Bookmark /> Save
                      </Button>
                      <Button variant="secondary" size="sm" disabled>
                        <ExternalLink /> View listing
                      </Button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </>
  );
}
