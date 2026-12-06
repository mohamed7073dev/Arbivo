import Link from "next/link";
import { Calculator, ExternalLink, ImageOff, MapPin, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { centsToDecimalString, formatCents } from "@/lib/money";
import type { DealListing } from "@/lib/sources/deals";
import { cn } from "@/lib/utils";

/** Listings at least this far below the median ask get highlighted. */
const HIGHLIGHT_PERCENT = 15;

export function ListingCard({
  listing,
  productName,
  medianCents,
}: {
  listing: DealListing;
  productName: string | null;
  medianCents: number | null;
}) {
  const below = listing.belowMedianPercent;
  const highlight = below !== null && below >= HIGHLIGHT_PERCENT;
  const slug = listing.match.kind === "console" ? listing.match.slug : null;

  const analyzeParams = new URLSearchParams({ title: listing.title, source: listing.url });
  if (slug) analyzeParams.set("product", slug);
  if (listing.priceCents !== null)
    analyzeParams.set("price", centsToDecimalString(listing.priceCents));

  return (
    <li
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border bg-card transition-colors",
        highlight ? "border-primary/60" : "border-border hover:border-foreground/20",
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {listing.imageUrl ? (
          // OfferUp serves its own thumbnails; we hotlink them rather than copy them.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={listing.imageUrl}
            alt=""
            loading="lazy"
            referrerPolicy="no-referrer"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <div className="grid size-full place-items-center text-muted-foreground">
            <ImageOff className="size-6" aria-hidden />
          </div>
        )}
        {highlight && (
          <span className="absolute top-2 left-2 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground tabular">
            {below.toFixed(0)}% below typical
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        {productName && <p className="text-xs font-medium text-muted-foreground">{productName}</p>}
        <h3 className="mt-1 line-clamp-2 text-sm leading-snug font-medium" title={listing.title}>
          {listing.title}
        </h3>

        <div className="mt-3 flex items-end justify-between gap-3">
          <p className="text-2xl font-semibold tracking-tight tabular">
            {listing.priceCents !== null ? formatCents(listing.priceCents) : "No price"}
          </p>
          {below !== null && !highlight && medianCents !== null && (
            <p
              className={cn(
                "text-xs font-medium tabular",
                below > 0 ? "text-positive" : "text-muted-foreground",
              )}
            >
              {below > 0 ? `${below.toFixed(0)}% below` : `${Math.abs(below).toFixed(0)}% above`}{" "}
              typical
            </p>
          )}
        </div>
        {medianCents !== null && (
          <p className="text-xs text-muted-foreground tabular">
            Typical ask here: {formatCents(medianCents)}
          </p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {listing.location && (
            <span className="flex items-center gap-1">
              <MapPin className="size-3" aria-hidden /> {listing.location}
            </span>
          )}
          {listing.shipping && (
            <span className="flex items-center gap-1">
              <Truck className="size-3" aria-hidden /> Ships
            </span>
          )}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2 pt-4">
          <Button asChild size="sm">
            <Link href={`/dashboard/analyzer?${analyzeParams.toString()}`}>
              <Calculator /> Analyze
            </Link>
          </Button>
          <Button asChild size="sm" variant="secondary">
            <a href={listing.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink /> OfferUp
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </Button>
        </div>
      </div>
    </li>
  );
}
