/**
 * Matches marketplace listing titles to products in the console catalog.
 *
 * Pure and dependency-free so it can be unit-tested. Slugs match `public.products.slug`.
 * Rules are deliberately conservative: an ambiguous title (two platforms, both Xbox
 * Series X and S, an accessory without a console) is left unmatched rather than guessed.
 */

export type ConsoleSlug =
  | "playstation-4"
  | "playstation-4-slim"
  | "playstation-4-pro"
  | "playstation-5"
  | "playstation-5-digital-edition"
  | "playstation-5-slim"
  | "playstation-5-pro"
  | "xbox-one"
  | "xbox-one-s"
  | "xbox-one-x"
  | "xbox-series-s"
  | "xbox-series-x"
  | "nintendo-switch"
  | "nintendo-switch-lite"
  | "nintendo-switch-oled"
  | "nintendo-switch-2";

/** Display names, matching `public.products.name`. */
export const CONSOLE_NAME: Record<ConsoleSlug, string> = {
  "playstation-4": "PlayStation 4",
  "playstation-4-slim": "PlayStation 4 Slim",
  "playstation-4-pro": "PlayStation 4 Pro",
  "playstation-5": "PlayStation 5",
  "playstation-5-digital-edition": "PlayStation 5 Digital",
  "playstation-5-slim": "PlayStation 5 Slim",
  "playstation-5-pro": "PlayStation 5 Pro",
  "xbox-one": "Xbox One",
  "xbox-one-s": "Xbox One S",
  "xbox-one-x": "Xbox One X",
  "xbox-series-s": "Xbox Series S",
  "xbox-series-x": "Xbox Series X",
  "nintendo-switch": "Nintendo Switch",
  "nintendo-switch-lite": "Switch Lite",
  "nintendo-switch-oled": "Switch OLED",
  "nintendo-switch-2": "Switch 2",
};

export type MatchResult =
  | {
      kind: "console";
      slug: ConsoleSlug;
      /** Priced well below normal for this model: possibly a steal, possibly a scam or mislabel. */
      unusuallyCheap?: true;
    }
  | { kind: "excluded"; reason: "spam" | "accessory" | "not-a-console" | "price" }
  | { kind: "unmatched" };

/** Plausible asking-price range in cents. Outside it the listing is likely a bundle, a part or a typo. */
const PRICE_RANGE: Record<ConsoleSlug, [number, number]> = {
  "playstation-4": [4_000, 35_000],
  "playstation-4-slim": [5_000, 35_000],
  "playstation-4-pro": [6_000, 45_000],
  "playstation-5": [20_000, 80_000],
  "playstation-5-digital-edition": [18_000, 70_000],
  "playstation-5-slim": [20_000, 80_000],
  "playstation-5-pro": [40_000, 120_000],
  "xbox-one": [3_000, 30_000],
  "xbox-one-s": [4_000, 30_000],
  "xbox-one-x": [6_000, 40_000],
  "xbox-series-s": [6_000, 40_000],
  "xbox-series-x": [18_000, 70_000],
  "nintendo-switch": [6_000, 40_000],
  "nintendo-switch-lite": [4_000, 25_000],
  "nintendo-switch-oled": [10_000, 45_000],
  "nintendo-switch-2": [25_000, 80_000],
};

/** "Controller for PS4", "compatible with Switch": the console is what it fits, not what it is. */
const MADE_FOR =
  /\b(compatible with|works with|\d+ ?pack|for (the )?(sony )?(ps ?\d|playstation|xbox|nintendo|switch))\b/;
const SPAM =
  /\b(no credit|pay ?down|financ\w*|lease|rent to own|down payment|payment plan|weekly|biweekly|layaway)\b/;
const NOT_A_CONSOLE =
  /\b(box only|empty box|just the box|for parts|parts only|as is|titles|games? (bundle|lot|collection)|amiibos?|home circuit|figures?|toys?|broken|not working|doesn t work|wtb|looking for|want to buy|buying|iso|trade only|gift card|code|codes|portal|vr2|psvr\d?|repair|repairs|fix|fixing|service|services|replacement|shell|motherboard|hdmi|port|logitech|g29|g920|g923|thrustmaster|racing|driving force|steering|pedals|monitor|tv|chair|desk|arcade stick|fight stick)\b/;
const ACCESSORY =
  /\b(controllers?|dualsense|joy ?cons?|games?|headsets?|case|skins?|stand|charg\w*|cables?|remote|cover|faceplates?|plates|dock|wheel|fan|mount|keyboard|mouse|sd card|memory card|hard drive|ssd|disc drive|grip|camera|stickers?)\b/;
const CONSOLE_SIGNAL =
  /\b(console|system|bundle|\d+ ?(tb|gb)|slim|oled|lite|disc edition|digital edition|with (\w+ )?controllers?|w (\w+ )?controllers?)\b/;

const PS5 = /\b(ps ?5|playstation ?5)\b/;
const PS4 = /\b(ps ?4|playstation ?4)\b/;
const XBOX = /\b(xbox|xsx|xss)\b/;
const SWITCH = /\b(switch|nintendo switch)\b/;

function normalize(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Identify which catalog console a title refers to, or null when unknown or ambiguous. */
export function classifyConsole(title: string): ConsoleSlug | null {
  const t = normalize(title);
  const platforms = [PS5.test(t), PS4.test(t), XBOX.test(t), SWITCH.test(t)].filter(Boolean);
  if (platforms.length !== 1) return null;

  if (PS5.test(t)) {
    if (/\bpro\b/.test(t) && !/\bpro controller/.test(t)) return "playstation-5-pro";
    if (/\bslim\b/.test(t)) return "playstation-5-slim";
    if (/\b(digital|disc ?free|discless|disk ?less|no disc)\b/.test(t))
      return "playstation-5-digital-edition";
    return "playstation-5";
  }
  if (PS4.test(t)) {
    if (/\bpro\b/.test(t) && !/\bpro controller/.test(t)) return "playstation-4-pro";
    if (/\bslim\b/.test(t)) return "playstation-4-slim";
    return "playstation-4";
  }
  if (XBOX.test(t)) {
    const x = /\b(series x|xsx|xbox x)\b/.test(t);
    const s = /\b(series s|xss|xbox s)\b/.test(t);
    if (x && s) return null;
    if (x) return "xbox-series-x";
    if (s) return "xbox-series-s";
    if (/\bone x\b/.test(t)) return "xbox-one-x";
    if (/\bone s\b/.test(t)) return "xbox-one-s";
    if (/\bone\b/.test(t)) return "xbox-one";
    return null;
  }
  if (/\bswitch ?2\b/.test(t)) return "nintendo-switch-2";
  if (/\boled\b/.test(t)) return "nintendo-switch-oled";
  if (/\blite\b/.test(t)) return "nintendo-switch-lite";
  return "nintendo-switch";
}

/** Decide whether a listing is a console we can price, and which one. */
export function matchListing(title: string, priceCents: number | null): MatchResult {
  const t = normalize(title);
  if (SPAM.test(t)) return { kind: "excluded", reason: "spam" };
  if (NOT_A_CONSOLE.test(t)) return { kind: "excluded", reason: "not-a-console" };
  if (MADE_FOR.test(t)) return { kind: "excluded", reason: "accessory" };
  if (ACCESSORY.test(t) && !CONSOLE_SIGNAL.test(t))
    return { kind: "excluded", reason: "accessory" };

  const slug = classifyConsole(title);
  if (!slug) return { kind: "unmatched" };

  const [min, max] = PRICE_RANGE[slug];
  // Cheap-but-plausible stays visible with a warning; absurd prices (a $20 "PS5") stay hidden.
  if (priceCents !== null && priceCents < min && priceCents >= Math.round(min * 0.4)) {
    return { kind: "console", slug, unusuallyCheap: true };
  }
  if (priceCents === null || priceCents < min || priceCents > max) {
    return { kind: "excluded", reason: "price" };
  }
  return { kind: "console", slug };
}

/** Median of a list of cents values (rounded down to a whole cent), or null when empty. */
export function medianCents(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : Math.floor((sorted[mid - 1]! + sorted[mid]!) / 2);
}
