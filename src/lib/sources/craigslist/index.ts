import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getSiteUrl } from "@/lib/env";
import type { OfferUpTopic } from "../offerup/topics";
import type { SourceResult } from "../result";
import { CRAIGSLIST_AREA_BY_CITY } from "./areas";
import { parseCraigslistPage } from "./parse";

/** What we search Craigslist's video-gaming category for, per console tab. */
const QUERY: Record<OfferUpTopic, string> = {
  ps5: "ps5",
  ps4: "ps4",
  "xbox-series-x": "xbox series x",
  "xbox-series-s": "xbox series s",
  "xbox-one": "xbox one",
  "nintendo-switch-2": "switch 2",
  "nintendo-switch": "nintendo switch",
};

/**
 * Fetches one Craigslist search page (video gaming category) for the city's nearest area.
 *
 * Source rules (docs/SECURITY.md → Marketplace data sources):
 * - Only `https://<area>.craigslist.org/search/vga?query=…`, which Craigslist's robots.txt
 *   allows. We read the static result list; no listing pages, no images, no login.
 * - Honest user agent naming Arbivo. No proxies, no retries against a block.
 * - Shared remote cache: each area + console is fetched at most about every 30 minutes,
 *   and a block or error backs off for an hour.
 * - Kill switch: set CRAIGSLIST_SOURCE_ENABLED=false to stop all requests.
 */
export async function getCraigslistListings(
  citySlug: string,
  topic: OfferUpTopic,
): Promise<SourceResult> {
  "use cache: remote";
  cacheTag("source:craigslist", `source:craigslist:${citySlug}:${topic}`);

  if (process.env.CRAIGSLIST_SOURCE_ENABLED === "false") {
    cacheLife("minutes");
    return { status: "disabled" };
  }

  const area = CRAIGSLIST_AREA_BY_CITY[citySlug];
  if (!area || !/^[a-z]+$/.test(area)) {
    cacheLife("hours");
    return { status: "error", message: "No Craigslist area for this city." };
  }

  const sourceUrl = `https://${area}.craigslist.org/search/vga?query=${encodeURIComponent(QUERY[topic])}`;
  const backOff = () => cacheLife({ stale: 300, revalidate: 3600, expire: 7200 });

  let response: Response;
  try {
    response = await fetch(sourceUrl, {
      headers: { "User-Agent": `ArbivoBot/0.1 (+${getSiteUrl()})`, Accept: "text/html" },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    backOff();
    return { status: "error", message: "Craigslist did not respond." };
  }

  if (response.status === 403 || response.status === 429 || response.status === 503) {
    backOff();
    return { status: "blocked", httpStatus: response.status };
  }
  if (!response.ok) {
    backOff();
    return { status: "error", message: `Craigslist returned HTTP ${response.status}.` };
  }

  const listings = parseCraigslistPage(await response.text());
  if (!listings) {
    backOff();
    return { status: "error", message: "Craigslist's page layout changed." };
  }

  cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });
  return { status: "ok", listings, fetchedAt: new Date().toISOString(), sourceUrl };
}
