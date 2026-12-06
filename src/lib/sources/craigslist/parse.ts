import { parseMoneyToCents } from "@/lib/money";
import type { MarketListing } from "../types";

const ITEM = /<li class="cl-static-search-result"[^>]*>([\s\S]*?)<\/li>/g;
const HREF = /<a href="([^"]+)"/;
const TITLE = /<div class="title">([\s\S]*?)<\/div>/;
const PRICE = /<div class="price">([\s\S]*?)<\/div>/;
const LOCATION = /<div class="location">([\s\S]*?)<\/div>/;
const ID_PATTERN = /^[a-zA-Z0-9]{4,64}$/;

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  "#39": "'",
  nbsp: " ",
};

function decode(text: string): string {
  return text
    .replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, code: string) => {
      if (code[0] === "#") {
        const n =
          code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : Number(code.slice(1));
        return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
      }
      return ENTITIES[code.toLowerCase()] ?? m;
    })
    .replace(/\s+/g, " ")
    .trim();
}

/** "houston tx (galleria)" → "Galleria, Houston, TX"-style tidy text; falls back to the raw value. */
export function tidyLocation(raw: string): string | null {
  const text = decode(raw);
  if (!text) return null;
  const match = /^(.*?)\s+([a-z]{2})(?:\s+\((.+)\))?$/i.exec(text);
  if (!match) return text;
  const titleCase = (s: string) => s.replace(/\b[a-z]/g, (c) => c.toUpperCase());
  const [, city, state, area] = match;
  const place = `${titleCase(city!)}, ${state!.toUpperCase()}`;
  return area ? `${titleCase(area)} · ${place}` : place;
}

function safeListingUrl(href: string): { url: string; id: string } | null {
  try {
    const url = new URL(decode(href));
    if (url.protocol !== "https:" || !/(^|\.)craigslist\.org$/.test(url.hostname)) return null;
    const id = url.pathname
      .split("/")
      .filter(Boolean)
      .pop()
      ?.replace(/\.html$/, "");
    return id && ID_PATTERN.test(id) ? { url: url.toString(), id } : null;
  } catch {
    return null;
  }
}

/**
 * Extracts listings from a Craigslist search page (the static, no-JavaScript result list).
 * Returns null when the page doesn't have that list (layout change or a block page).
 */
export function parseCraigslistPage(html: string): MarketListing[] | null {
  if (!html.includes("cl-static-search-results")) return null;

  const listings: MarketListing[] = [];
  const seen = new Set<string>();
  for (const [, body] of html.matchAll(ITEM)) {
    const link = safeListingUrl(HREF.exec(body!)?.[1] ?? "");
    const title = decode(TITLE.exec(body!)?.[1] ?? "");
    if (!link || !title || seen.has(link.id)) continue;
    seen.add(link.id);
    const price = decode(PRICE.exec(body!)?.[1] ?? "");
    listings.push({
      id: `craigslist:${link.id}`,
      source: "craigslist",
      title: title.slice(0, 200),
      priceCents: price ? parseMoneyToCents(price) : null,
      location: tidyLocation(LOCATION.exec(body!)?.[1] ?? ""),
      imageUrl: null,
      url: link.url,
    });
  }
  return listings;
}
