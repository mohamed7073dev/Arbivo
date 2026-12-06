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

const STATE_NAMES: Record<string, string> = {
  AL: "Alabama",
  AK: "Alaska",
  AZ: "Arizona",
  AR: "Arkansas",
  CA: "California",
  CO: "Colorado",
  CT: "Connecticut",
  DE: "Delaware",
  DC: "District of Columbia",
  FL: "Florida",
  GA: "Georgia",
  HI: "Hawaii",
  ID: "Idaho",
  IL: "Illinois",
  IN: "Indiana",
  IA: "Iowa",
  KS: "Kansas",
  KY: "Kentucky",
  LA: "Louisiana",
  ME: "Maine",
  MD: "Maryland",
  MA: "Massachusetts",
  MI: "Michigan",
  MN: "Minnesota",
  MS: "Mississippi",
  MO: "Missouri",
  MT: "Montana",
  NE: "Nebraska",
  NV: "Nevada",
  NH: "New Hampshire",
  NJ: "New Jersey",
  NM: "New Mexico",
  NY: "New York",
  NC: "North Carolina",
  ND: "North Dakota",
  OH: "Ohio",
  OK: "Oklahoma",
  OR: "Oregon",
  PA: "Pennsylvania",
  RI: "Rhode Island",
  SC: "South Carolina",
  SD: "South Dakota",
  TN: "Tennessee",
  TX: "Texas",
  UT: "Utah",
  VT: "Vermont",
  VA: "Virginia",
  WA: "Washington",
  WV: "West Virginia",
  WI: "Wisconsin",
  WY: "Wyoming",
};

export type CityOption = { slug: string; city: string; state: string };

/** Every OfferUp city, split into city name and state code, for the location pickers. */
export function listOfferUpCities(): CityOption[] {
  return OFFERUP_CITIES.map(([slug, name]) => {
    const comma = name.lastIndexOf(", ");
    return { slug, city: name.slice(0, comma), state: name.slice(comma + 2) };
  });
}

/** States that have at least one OfferUp city, sorted by full name. */
export function listOfferUpStates(): { code: string; name: string }[] {
  const codes = new Set(listOfferUpCities().map((c) => c.state));
  return [...codes]
    .map((code) => ({ code, name: STATE_NAMES[code] ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function isOfferUpTopic(value: string | undefined): value is OfferUpTopic {
  return OFFERUP_TOPICS.some((t) => t.key === value);
}

export function topicLabel(topic: OfferUpTopic): string {
  return OFFERUP_TOPICS.find((t) => t.key === topic)?.label ?? topic;
}
