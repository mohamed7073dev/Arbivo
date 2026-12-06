import Link from "next/link";
import { Calculator, ExternalLink, ImageOff, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { centsToDecimalString, formatCents } from "@/lib/money";
import { GOOD_DEAL_PERCENT, type DealListing } from "@/lib/sources/deals";

/** "$400" for whole dollars, "$399.99" otherwise. */
function formatPrice(cents: number): string {
  const text = formatCents(cents);
  return cents % 100 === 0 ? text.replace(/\.00$/, "") : text;
}

export function ListingCard({
  listing,
  medianCents,
}: {
  listing: DealListing;
  medianCents: number | null;
}) {
  const below = listing.belowMedianPercent;
  const goodDeal = below !== null && below >= GOOD_DEAL_PERCENT;
  const slug = listing.match.kind === "console" ? listing.match.slug : null;

  const analyzeParams = new URLSearchParams({ title: listing.title, source: listing.url });
  if (slug) analyzeParams.set("product", slug);
  if (listing.priceCents !== null)
    analyzeParams.set("price", centsToDecimalString(listing.priceCents));

  return (
    <li className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-foreground/20">
      <a
        href={listing.url}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block aspect-[4/3] overflow-hidden bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        tabIndex={-1}
        aria-hidden
      >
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
          <span className="grid size-full place-items-center text-muted-foreground">
            <ImageOff className="size-6" />
          </span>
        )}
        {goodDeal && medianCents !== null && (
          <span
            className="absolute top-2 left-2 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground tabular"
            title={`Usually listed around ${formatCents(medianCents)} here`}
          >
            {Math.round(below)}% under
          </span>
        )}
      </a>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xl font-semibold tracking-tight tabular">
          {listing.priceCents !== null ? formatPrice(listing.priceCents) : "No price"}
        </p>
        <h3 className="mt-1 line-clamp-2 text-sm leading-snug" title={listing.title}>
          {listing.title}
        </h3>
        {listing.location && (
          <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3" aria-hidden /> {listing.location}
          </p>
        )}

        <div className="mt-auto flex gap-2 pt-4">
          <Button asChild size="sm" className="flex-1">
            <Link href={`/dashboard/analyzer?${analyzeParams.toString()}`}>
              <Calculator /> Analyze
            </Link>
          </Button>
          <Button asChild size="sm" variant="secondary">
            <a href={listing.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              <span className="sr-only">View on OfferUp (opens in a new tab)</span>
            </a>
          </Button>
        </div>
      </div>
    </li>
  );
}
