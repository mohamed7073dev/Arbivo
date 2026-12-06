export type MarketSource = "offerup" | "craigslist";

export const SOURCE_LABEL: Record<MarketSource, string> = {
  offerup: "OfferUp",
  craigslist: "Craigslist",
};

/** One marketplace listing, normalized across sources. */
export type MarketListing = {
  /** Unique across sources: `<source>:<source id>`. */
  id: string;
  source: MarketSource;
  title: string;
  /** Asking price in cents, or null when the listing has no usable price. */
  priceCents: number | null;
  location: string | null;
  imageUrl: string | null;
  url: string;
};
