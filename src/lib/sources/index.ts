import "server-only";
import { getCraigslistListings } from "./craigslist";
import { getOfferUpListings } from "./offerup";
import { getOfferUpCity, type OfferUpTopic } from "./offerup/topics";
import type { SourceResult } from "./result";
import type { MarketListing, MarketSource } from "./types";

export type CombinedListings = {
  listings: MarketListing[];
  /** Oldest fetch time among the sources that answered, or null when none did. */
  fetchedAt: string | null;
  sources: Record<MarketSource, SourceResult["status"]>;
};

/**
 * Listings for one city and console from every enabled source, merged into one feed.
 * Each source is cached and fails independently, so one source being down still
 * shows the other's listings.
 */
export async function getListings(
  citySlug: string,
  topic: OfferUpTopic,
): Promise<CombinedListings> {
  const offerUpHasPage = getOfferUpCity(citySlug)?.topics.includes(topic) ?? false;
  const [offerup, craigslist] = await Promise.all([
    offerUpHasPage
      ? getOfferUpListings(citySlug, topic)
      : Promise.resolve<SourceResult>({ status: "error", message: "No OfferUp page." }),
    getCraigslistListings(citySlug, topic),
  ]);

  const ok = [offerup, craigslist].filter(
    (r): r is Extract<SourceResult, { status: "ok" }> => r.status === "ok",
  );
  // Interleave so neither source dominates the default order.
  const listings: MarketListing[] = [];
  const longest = Math.max(0, ...ok.map((r) => r.listings.length));
  for (let i = 0; i < longest; i++)
    for (const r of ok) if (r.listings[i]) listings.push(r.listings[i]!);

  return {
    listings,
    fetchedAt: ok.map((r) => r.fetchedAt).sort()[0] ?? null,
    sources: { offerup: offerup.status, craigslist: craigslist.status },
  };
}
