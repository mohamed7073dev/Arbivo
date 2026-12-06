import type { MarketListing } from "./types";

/** Outcome of fetching one page from a marketplace source. */
export type SourceResult =
  | { status: "ok"; listings: MarketListing[]; fetchedAt: string; sourceUrl: string }
  | { status: "disabled" }
  | { status: "blocked"; httpStatus: number }
  | { status: "error"; message: string };
