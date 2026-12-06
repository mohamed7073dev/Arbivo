import { OFFERUP_CITIES } from "./cities";

/**
 * OfferUp console topic pages. The order matches the bit positions in OFFERUP_CITIES.
 * These are the `/c/video-games-and-consoles/<topic>/in/<city>` pages OfferUp lists in
 * its public sitemap for crawlers (its robots.txt disallows keyword search for bots).
 */
export const OFFERUP_TOPICS = [
  { key: "ps5", label: "PlayStation 5" },
  { key: "ps4", label: "PlayStation 4" },
  { key: "xbox-series-x", label: "Xbox Series X" },
  { key: "xbox-series-s", label: "Xbox Series S" },
  { key: "xbox-one", label: "Xbox One" },
  { key: "nintendo-switch-2", label: "Switch 2" },
  { key: "nintendo-switch", label: "Switch" },
] as const;

export type OfferUpTopic = (typeof OFFERUP_TOPICS)[number]["key"];

export type OfferUpCity = { slug: string; name: string; topics: OfferUpTopic[] };

export const DEFAULT_CITY = "los-angeles-ca";
export const DEFAULT_TOPIC: OfferUpTopic = "ps5";

const bySlug = new Map<string, OfferUpCity>(
  OFFERUP_CITIES.map(([slug, name, mask]) => [
    slug,
    { slug, name, topics: OFFERUP_TOPICS.filter((_, i) => mask & (1 << i)).map((t) => t.key) },
  ]),
);

export function getOfferUpCity(slug: string | undefined): OfferUpCity | undefined {
  return slug ? bySlug.get(slug) : undefined;
}

export function listOfferUpCities(): { slug: string; name: string }[] {
  return OFFERUP_CITIES.map(([slug, name]) => ({ slug, name }));
}

export function isOfferUpTopic(value: string | undefined): value is OfferUpTopic {
  return OFFERUP_TOPICS.some((t) => t.key === value);
}

export function topicLabel(topic: OfferUpTopic): string {
  return OFFERUP_TOPICS.find((t) => t.key === topic)?.label ?? topic;
}
