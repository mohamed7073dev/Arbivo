import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getSiteUrl } from "@/lib/env";
import { parseOfferUpPage, type OfferUpListing } from "./parse";
import { getOfferUpCity, type OfferUpTopic } from "./topics";

export type { OfferUpListing } from "./parse";

export type OfferUpResult =
  | { status: "ok"; listings: OfferUpListing[]; fetchedAt: string; sourceUrl: string }
  | { status: "disabled" }
  | { status: "blocked"; httpStatus: number }
  | { status: "error"; message: string };

/**
 * Fetches one OfferUp console topic page for a city.
 *
 * Source rules (docs/SECURITY.md → Marketplace data sources):
 * - Only `/c/video-games-and-consoles/<topic>/in/<city>` pages, which OfferUp lists in its
 *   public sitemap and robots.txt allows. No keyword search, no API, no login.
 * - Honest user agent naming Arbivo. No proxies, no retries against a block.
 * - Shared remote cache: each city + console page is fetched at most about every 30
 *   minutes, and a block or error backs off for an hour.
 * - Kill switch: set OFFERUP_SOURCE_ENABLED=false to stop all requests.
 */
export async function getOfferUpListings(
  citySlug: string,
  topic: OfferUpTopic,
): Promise<OfferUpResult> {
  "use cache: remote";
  cacheTag("source:offerup", `source:offerup:${citySlug}:${topic}`);

  if (process.env.OFFERUP_SOURCE_ENABLED === "false") {
    cacheLife("minutes");
    return { status: "disabled" };
  }

  const city = getOfferUpCity(citySlug);
  if (!city || !city.topics.includes(topic)) {
    cacheLife("hours");
    return { status: "error", message: "OfferUp has no page for this city and console." };
  }

  const sourceUrl = `https://offerup.com/c/video-games-and-consoles/${topic}/in/${city.slug}`;
  const backOff = () => cacheLife({ stale: 300, revalidate: 3600, expire: 7200 });

  let response: Response;
  try {
    response = await fetch(sourceUrl, {
      headers: {
        "User-Agent": `ArbivoBot/0.1 (+${getSiteUrl()})`,
        Accept: "text/html",
      },
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    backOff();
    return { status: "error", message: "OfferUp did not respond." };
  }

  if (response.status === 403 || response.status === 429 || response.status === 503) {
    backOff();
    return { status: "blocked", httpStatus: response.status };
  }
  if (!response.ok) {
    backOff();
    return { status: "error", message: `OfferUp returned HTTP ${response.status}.` };
  }

  const listings = parseOfferUpPage(await response.text());
  if (!listings) {
    backOff();
    return {
      status: "error",
      message: "OfferUp's page layout changed, so listings could not be read.",
    };
  }

  cacheLife({ stale: 300, revalidate: 1800, expire: 7200 });
  return { status: "ok", listings, fetchedAt: new Date().toISOString(), sourceUrl };
}
