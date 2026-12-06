import type { Metadata } from "next";
import { Suspense } from "react";
import { AlertTriangle, PackageSearch, Radio } from "lucide-react";
import { DealFilters, SortSelect } from "@/components/deals/deal-filters";
import { ListingCard } from "@/components/deals/listing-card";
import { RelativeTime } from "@/components/deals/relative-time";
import { EmptyState, PageHeader, PanelSkeleton } from "@/components/dashboard/page-parts";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCents } from "@/lib/money";
import {
  buildDeals,
  GOOD_DEAL_PERCENT,
  isDealSort,
  matchesQuery,
  type DealListing,
  type DealSort,
} from "@/lib/sources/deals";
import { getOfferUpListings } from "@/lib/sources/offerup";
import {
  DEFAULT_CITY,
  DEFAULT_TOPIC,
  getOfferUpCity,
  isOfferUpTopic,
  listOfferUpCities,
  listOfferUpStates,
} from "@/lib/sources/offerup/topics";

export const metadata: Metadata = { title: "Deal Finder" };

type SearchParams = PageProps<"/dashboard/deals">["searchParams"];

export default function DealFinderPage({ searchParams }: PageProps<"/dashboard/deals">) {
  return (
    <>
      <PageHeader
        title="Deal Finder"
        description="Live console listings near you. Good deals are flagged."
        actions={
          <Badge variant="positive">
            <Radio aria-hidden /> Live · OfferUp
          </Badge>
        }
      />
      <Suspense fallback={<DealsSkeleton />}>
        <Deals searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function Deals({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const requestedCity = getOfferUpCity(first(params.city));
  const city = requestedCity ?? getOfferUpCity(DEFAULT_CITY)!;
  const requestedTopic = first(params.console);
  const topic =
    isOfferUpTopic(requestedTopic) && city.topics.includes(requestedTopic)
      ? requestedTopic
      : city.topics.includes(DEFAULT_TOPIC)
        ? DEFAULT_TOPIC
        : city.topics[0]!;
  const sortParam = first(params.sort);
  const sort = isDealSort(sortParam) ? sortParam : "deals";
  const query = (first(params.q) ?? "").slice(0, 80);

  const result = await getOfferUpListings(city.slug, topic);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <DealFilters
        states={listOfferUpStates()}
        cities={listOfferUpCities()}
        city={city.slug}
        topic={topic}
        availableTopics={city.topics}
        sort={sort}
        query={query}
        cityFromUrl={Boolean(requestedCity)}
      />

      {result.status === "ok" ? (
        <Results result={result} sort={sort} query={query} />
      ) : (
        <Alert variant={result.status === "disabled" ? "info" : "warning"}>
          <AlertTriangle aria-hidden />
          <div>
            <p className="font-medium">
              {result.status === "disabled"
                ? "Live listings are switched off."
                : result.status === "blocked"
                  ? "OfferUp isn't responding to us right now."
                  : "Listings couldn't be loaded."}
            </p>
            <p className="mt-1 text-muted-foreground">Try again in a little while.</p>
          </div>
        </Alert>
      )}
    </div>
  );
}

function Results({
  result,
  sort,
  query,
}: {
  result: Extract<Awaited<ReturnType<typeof getOfferUpListings>>, { status: "ok" }>;
  sort: DealSort;
  query: string;
}) {
  const built = buildDeals(result.listings, sort);
  const medianBySlug = new Map(built.models.map((m) => [m.slug, m.medianCents]));
  const medianOf = (l: DealListing) =>
    l.match.kind === "console" ? (medianBySlug.get(l.match.slug) ?? null) : null;

  const consoles = built.consoles.filter((l) => matchesQuery(l.title, query));
  const others = built.others.filter((l) => matchesQuery(l.title, query));
  const goodDeals = consoles.filter((l) => (l.belowMedianPercent ?? 0) >= GOOD_DEAL_PERCENT).length;

  return (
    <>
      <div className="-mt-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{consoles.length}</span>{" "}
          {consoles.length === 1 ? "listing" : "listings"}
          {goodDeals > 0 && (
            <>
              {" · "}
              <span className="font-medium text-primary">
                {goodDeals} good {goodDeals === 1 ? "deal" : "deals"}
              </span>
            </>
          )}
          <span className="hidden sm:inline">
            {" · updated "}
            <RelativeTime iso={result.fetchedAt} />
          </span>
        </p>
        <SortSelect sort={sort} />
      </div>

      {consoles.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title={query ? `Nothing matches “${query}”` : "No consoles listed here right now"}
          description={
            query ? "Try fewer words or clear the search." : "Try another console or a nearby city."
          }
        />
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {consoles.map((l) => (
            <ListingCard key={l.id} listing={l} medianCents={medianOf(l)} />
          ))}
        </ul>
      )}

      {others.length > 0 && (
        <details className="group rounded-xl border border-border [&_summary::-webkit-details-marker]:hidden">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm text-muted-foreground hover:text-foreground">
            {others.length} hidden (accessories, games, ads)
          </summary>
          <ul className="divide-y divide-border border-t border-border text-sm">
            {others.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <a
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 truncate hover:underline"
                >
                  {l.title}
                </a>
                <span className="shrink-0 text-muted-foreground tabular">
                  {l.priceCents !== null ? formatCents(l.priceCents) : ""}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <p className="text-xs text-muted-foreground">
        Asking prices from{" "}
        <a
          href={result.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          OfferUp
        </a>
        . &ldquo;% under&rdquo; compares with what the same model is usually listed for here. Not
        affiliated with OfferUp.
      </p>
    </>
  );
}

function DealsSkeleton() {
  return (
    <div className="grid gap-6">
      <PanelSkeleton className="h-28" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-96 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
