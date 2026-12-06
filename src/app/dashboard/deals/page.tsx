import type { Metadata } from "next";
import { Suspense } from "react";
import { AlertTriangle, PackageSearch, Radio } from "lucide-react";
import { DealFilters } from "@/components/deals/deal-filters";
import { ListingCard } from "@/components/deals/listing-card";
import { RelativeTime } from "@/components/deals/relative-time";
import { EmptyState, PageHeader, PanelSkeleton } from "@/components/dashboard/page-parts";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { getProducts } from "@/lib/data/catalog";
import { formatCents } from "@/lib/money";
import { buildDeals, isDealSort, MIN_SAMPLE, type DealListing } from "@/lib/sources/deals";
import { getOfferUpListings } from "@/lib/sources/offerup";
import {
  DEFAULT_CITY,
  DEFAULT_TOPIC,
  getOfferUpCity,
  isOfferUpTopic,
  listOfferUpCities,
  topicLabel,
} from "@/lib/sources/offerup/topics";

export const metadata: Metadata = { title: "Deal Finder" };

type SearchParams = PageProps<"/dashboard/deals">["searchParams"];

export default function DealFinderPage({ searchParams }: PageProps<"/dashboard/deals">) {
  return (
    <>
      <PageHeader
        title="Deal Finder"
        description="Live console listings near you, compared with what the same model is listed for nearby."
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

  const [result, products] = await Promise.all([
    getOfferUpListings(city.slug, topic),
    getProducts(),
  ]);
  const nameBySlug = new Map(products.map((p) => [p.slug, p.name]));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
      <DealFilters
        cities={listOfferUpCities()}
        city={city.slug}
        topic={topic}
        availableTopics={city.topics}
        sort={sort}
        cityFromUrl={Boolean(requestedCity)}
      />

      {result.status === "ok" ? (
        <Results
          listings={result}
          nameBySlug={nameBySlug}
          sort={sort}
          cityName={city.name}
          topicName={topicLabel(topic)}
        />
      ) : (
        <Alert variant={result.status === "disabled" ? "info" : "warning"}>
          <AlertTriangle aria-hidden />
          <div>
            <p className="font-medium">
              {result.status === "disabled"
                ? "The OfferUp source is switched off."
                : result.status === "blocked"
                  ? "OfferUp is not accepting our requests right now."
                  : "Listings could not be loaded."}
            </p>
            <p className="mt-1 text-muted-foreground">
              {result.status === "disabled"
                ? "An administrator turned off live OfferUp listings. Nothing is being fetched."
                : result.status === "blocked"
                  ? `OfferUp answered with HTTP ${result.httpStatus}. Arbivo backs off for an hour instead of retrying.`
                  : `${result.message} Try again later.`}
            </p>
          </div>
        </Alert>
      )}
    </div>
  );
}

function Results({
  listings: result,
  nameBySlug,
  sort,
  cityName,
  topicName,
}: {
  listings: Extract<Awaited<ReturnType<typeof getOfferUpListings>>, { status: "ok" }>;
  nameBySlug: Map<string, string>;
  sort: Parameters<typeof buildDeals>[1];
  cityName: string;
  topicName: string;
}) {
  const { consoles, others, models } = buildDeals(result.listings, sort);
  const medianBySlug = new Map(models.map((m) => [m.slug, m.medianCents]));
  const nameOf = (l: DealListing) =>
    l.match.kind === "console" ? (nameBySlug.get(l.match.slug) ?? null) : null;
  const medianOf = (l: DealListing) =>
    l.match.kind === "console" ? (medianBySlug.get(l.match.slug) ?? null) : null;
  const deals = consoles.filter((l) => (l.belowMedianPercent ?? 0) >= 15).length;

  return (
    <>
      <section aria-label="Summary" className="grid grid-cols-3 gap-2 sm:gap-3">
        <Stat label="Consoles" value={String(consoles.length)} hint={`${topicName} in ${cityName}`} />
        <Stat
          label="15%+ below"
          value={String(deals)}
          hint="compared with the same model nearby"
          accent={deals > 0}
        />
        <Stat
          label="Updated"
          value={<RelativeTime iso={result.fetchedAt} />}
          hint="refreshes about every 30 minutes"
        />
      </section>

      {models.length > 0 && (
        <section aria-label="Typical asking prices" className="flex flex-wrap gap-2">
          {models.map((m) => (
            <span
              key={m.slug}
              className="rounded-full border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground tabular"
            >
              <span className="font-medium text-foreground">
                {nameBySlug.get(m.slug) ?? m.slug}
              </span>
              {" · "}
              {m.medianCents !== null
                ? `typical ask ${formatCents(m.medianCents)}`
                : `fewer than ${MIN_SAMPLE} listings`}
              {` · ${m.count} listed`}
            </span>
          ))}
        </section>
      )}

      {consoles.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No consoles found on this page"
          description="OfferUp's page for this city had listings, but none we could match to a console. Try another console or a bigger city nearby."
        />
      ) : (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {consoles.map((l) => (
            <ListingCard key={l.id} listing={l} productName={nameOf(l)} medianCents={medianOf(l)} />
          ))}
        </ul>
      )}

      {others.length > 0 && (
        <details className="group rounded-xl border border-border bg-card [&_summary::-webkit-details-marker]:hidden">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm text-muted-foreground hover:text-foreground">
            <span className="group-open:hidden">Show</span>
            <span className="hidden group-open:inline">Hide</span> {others.length} other listings
            (accessories, games, unclear titles, financing ads)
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
                  {l.priceCents !== null ? formatCents(l.priceCents) : "—"}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <p className="text-xs text-muted-foreground">
        Listings come from OfferUp&apos;s public{" "}
        <a
          href={result.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-foreground"
        >
          {topicName} page for {cityName}
        </a>
        . Prices are asking prices, not sold prices, and &ldquo;typical&rdquo; is the median ask for
        the same model on that page. Arbivo is not affiliated with OfferUp.
      </p>
    </>
  );
}

function Stat({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: React.ReactNode;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-border bg-card p-3 sm:p-4">
      <p className="truncate text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-1 text-lg font-semibold tracking-tight tabular sm:text-2xl ${accent ? "text-primary" : ""}`}
      >
        {value}
      </p>
      <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{hint}</p>
    </div>
  );
}

function DealsSkeleton() {
  return (
    <div className="grid gap-6">
      <PanelSkeleton className="h-32" />
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-96 rounded-xl" />
        ))}
      </div>
    </div>
  );
}
