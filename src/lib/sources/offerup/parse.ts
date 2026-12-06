import { parseMoneyToCents } from "@/lib/money";

export type OfferUpListing = {
  id: string;
  title: string;
  /** Asking price in cents, or null when the listing has no usable price. */
  priceCents: number | null;
  location: string | null;
  imageUrl: string | null;
  url: string;
  localPickup: boolean;
  shipping: boolean;
};

const NEXT_DATA = /<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/;
const ID_PATTERN = /^[a-zA-Z0-9-]{1,64}$/;

function asString(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
}

function safeImageUrl(value: unknown): string | null {
  const url = asString(value);
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && parsed.hostname.endsWith(".offerup.com") ? url : null;
  } catch {
    return null;
  }
}

/**
 * Extracts listings from an OfferUp topic page. Returns null when the page does not have
 * the expected structure (layout change or a block page), so callers can report it.
 */
export function parseOfferUpPage(html: string): OfferUpListing[] | null {
  const match = NEXT_DATA.exec(html);
  if (!match?.[1]) return null;

  let data: unknown;
  try {
    data = JSON.parse(match[1]);
  } catch {
    return null;
  }

  const tiles = (
    data as { props?: { pageProps?: { searchFeedResponse?: { looseTiles?: unknown } } } }
  )?.props?.pageProps?.searchFeedResponse?.looseTiles;
  if (!Array.isArray(tiles)) return null;

  const listings: OfferUpListing[] = [];
  const seen = new Set<string>();
  for (const tile of tiles) {
    const raw = (tile as { listing?: Record<string, unknown> } | null)?.listing;
    if (!raw) continue;
    const id = asString(raw.listingId);
    const title = asString(raw.title);
    if (!id || !title || !ID_PATTERN.test(id) || seen.has(id)) continue;
    seen.add(id);

    const flags = Array.isArray(raw.flags) ? raw.flags.filter((f) => typeof f === "string") : [];
    const price = asString(raw.price);
    listings.push({
      id,
      title: title.slice(0, 200),
      priceCents: price ? parseMoneyToCents(price) : null,
      location: asString(raw.locationName),
      imageUrl: safeImageUrl((raw.image as { url?: unknown } | null)?.url),
      url: `https://offerup.com/item/detail/${id}`,
      localPickup: flags.includes("LOCAL_PICKUP"),
      shipping: flags.some((f) => f.includes("SHIP")),
    });
  }
  return listings;
}
