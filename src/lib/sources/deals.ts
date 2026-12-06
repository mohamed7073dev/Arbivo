import { matchListing, medianCents, type ConsoleSlug, type MatchResult } from "./matching";
import type { MarketListing } from "./types";

/** Minimum matched listings of one model before we show a "typical asking price". */
export const MIN_SAMPLE = 3;

/** A console this far (percent) below the typical ask for its model counts as a good deal. */
export const GOOD_DEAL_PERCENT = 15;

/** True when every word of the search query appears in the title (case-insensitive). */
export function matchesQuery(title: string, query: string): boolean {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const haystack = title.toLowerCase();
  return words.every((w) => haystack.includes(w));
}

export type DealListing = MarketListing & {
  /** Position on the source page (OfferUp shows newest and most relevant first). */
  position: number;
  match: MatchResult;
  /** Set for matched consoles: how far below (positive) or above (negative) the median ask. */
  belowMedianPercent: number | null;
};

export type ModelSummary = {
  slug: ConsoleSlug;
  count: number;
  medianCents: number | null;
};

export type DealSort = "deals" | "price-asc" | "price-desc" | "recent";

/**
 * Splits listings into priceable consoles and everything else, and compares each console
 * with the median asking price of the same model on the same page. Asking prices are not
 * sold prices; the UI labels them that way.
 */
export function buildDeals(listings: MarketListing[], sort: DealSort = "deals") {
  const matched = listings.map((l) => ({ ...l, match: matchListing(l.title, l.priceCents) }));

  const pricesByModel = new Map<ConsoleSlug, number[]>();
  for (const l of matched) {
    // Unusually cheap listings don't count toward the typical price.
    if (l.match.kind === "console" && !l.match.unusuallyCheap && l.priceCents !== null) {
      const list = pricesByModel.get(l.match.slug) ?? [];
      list.push(l.priceCents);
      pricesByModel.set(l.match.slug, list);
    }
  }

  const models: ModelSummary[] = [...pricesByModel.entries()]
    .map(([slug, prices]) => ({
      slug,
      count: prices.length,
      medianCents: prices.length >= MIN_SAMPLE ? medianCents(prices) : null,
    }))
    .sort((a, b) => b.count - a.count);
  const medianBySlug = new Map(models.map((m) => [m.slug, m.medianCents]));

  const withDelta: DealListing[] = matched.map((l, position) => {
    const median = l.match.kind === "console" ? medianBySlug.get(l.match.slug) : null;
    const below =
      median && l.priceCents !== null
        ? Math.round(((median - l.priceCents) / median) * 1000) / 10
        : null;
    return { ...l, position, belowMedianPercent: below };
  });

  const consoles = withDelta.filter((l) => l.match.kind === "console");
  const others = withDelta.filter((l) => l.match.kind !== "console");

  const byIndex = (a: DealListing, b: DealListing) => a.position - b.position;
  const price = (l: DealListing) => l.priceCents ?? 0;
  const sorters: Record<DealSort, (a: DealListing, b: DealListing) => number> = {
    deals: (a, b) => (b.belowMedianPercent ?? -Infinity) - (a.belowMedianPercent ?? -Infinity),
    "price-asc": (a, b) => price(a) - price(b),
    "price-desc": (a, b) => price(b) - price(a),
    recent: byIndex,
  };
  consoles.sort((a, b) => sorters[sort](a, b) || byIndex(a, b));

  return { consoles, others, models };
}

export function isDealSort(value: string | undefined): value is DealSort {
  return value === "deals" || value === "price-asc" || value === "price-desc" || value === "recent";
}
