import { describe, expect, it } from "vitest";
import { buildDeals } from "./deals";
import { classifyConsole, matchListing, medianCents } from "./matching";
import { parseCraigslistPage, tidyLocation } from "./craigslist/parse";
import { parseOfferUpPage } from "./offerup/parse";

describe("classifyConsole", () => {
  it.each([
    ["Sony PlayStation 5 Pro 2TB Disc-Free Console", "playstation-5-pro"],
    ["PS5 1TB Slim Disc Bundle", "playstation-5-slim"],
    ["PS5 Digital Edition w/ controller", "playstation-5-digital-edition"],
    ["PlayStation 5 console", "playstation-5"],
    ["PS4 Pro 1TB", "playstation-4-pro"],
    ["ps4 slim 500gb", "playstation-4-slim"],
    ["Xbox Series X 1TB", "xbox-series-x"],
    ["XSS like new", "xbox-series-s"],
    ["Xbox One X 1TB", "xbox-one-x"],
    ["Xbox One S", "xbox-one-s"],
    ["Xbox One 500GB", "xbox-one"],
    ["Nintendo Switch 2 Mario Kart bundle", "nintendo-switch-2"],
    ["Switch OLED white", "nintendo-switch-oled"],
    ["Nintendo Switch Lite turquoise", "nintendo-switch-lite"],
    ["Nintendo Switch v2 with dock", "nintendo-switch"],
  ])("%s → %s", (title, slug) => {
    expect(classifyConsole(title)).toBe(slug);
  });

  it("refuses ambiguous titles", () => {
    expect(classifyConsole("PS5 or Xbox Series X")).toBeNull();
    expect(classifyConsole("Xbox Series X and Series S")).toBeNull();
    expect(classifyConsole("Xbox")).toBeNull();
  });

  it("does not read 'pro controller' as a Pro console", () => {
    expect(classifyConsole("PS5 console with pro controller")).toBe("playstation-5");
  });
});

describe("matchListing", () => {
  it("accepts a console at a plausible price", () => {
    expect(matchListing("Sony PlayStation 5 Slim 1TB Console with Controller", 52_700)).toEqual({
      kind: "console",
      slug: "playstation-5-slim",
    });
  });

  it("drops financing spam, accessories and non-consoles", () => {
    expect(matchListing("Ps5 Disc New Sealed No Credit Needed Pay Down Only", 2_900).kind).toBe(
      "excluded",
    );
    expect(matchListing("ps5 controller", 4_000)).toEqual({
      kind: "excluded",
      reason: "accessory",
    });
    expect(matchListing("GTA 6 PS5 CODE EDITTION", 6_500).kind).toBe("excluded");
    expect(matchListing("PS5 box only", 1_000).kind).toBe("excluded");
    expect(matchListing("Ps5 hdmi", 15_000).kind).toBe("excluded");
    expect(matchListing("PS5 Game Bundle - 12 Titles", 25_000).kind).toBe("excluded");
    expect(matchListing("**AS-IS** PS5 SLIM DIGITAL USE ONLY", 45_000).kind).toBe("excluded");
    expect(matchListing("PS5 Disc Bundle - GTA 6 Ready", 74_900).kind).toBe("console");
    expect(
      matchListing("2 Pack BUNDLE PS4 controller for Sony PlayStation 4 console slim Pro", 8_500)
        .kind,
    ).toBe("excluded");
    expect(matchListing("PS5 for sale, works great", 40_000).kind).toBe("console");
    expect(matchListing("Ps5 Logitech G29 SE driving force", 22_000).kind).toBe("excluded");
  });

  it("keeps consoles sold with a controller", () => {
    expect(matchListing("PS5 Slim with 2 controllers", 40_000).kind).toBe("console");
  });

  it("drops implausible prices", () => {
    expect(matchListing("PS5 Slim console", 1_000)).toEqual({ kind: "excluded", reason: "price" });
    expect(matchListing("Sony PS5 Pro Bundle", 27_500)).toEqual({
      kind: "console",
      slug: "playstation-5-pro",
      unusuallyCheap: true,
    });
    expect(matchListing("PS5 Slim console", null)).toEqual({ kind: "excluded", reason: "price" });
  });
});

describe("medianCents", () => {
  it("handles odd, even and empty lists", () => {
    expect(medianCents([300, 100, 200])).toBe(200);
    expect(medianCents([100, 200, 300, 401])).toBe(250);
    expect(medianCents([])).toBeNull();
  });
});

const page = (tiles: unknown[]) =>
  `<html><script id="__NEXT_DATA__" type="application/json">${JSON.stringify({
    props: { pageProps: { searchFeedResponse: { looseTiles: tiles } } },
  })}</script></html>`;

const tile = (id: string, title: string, price: string, flags = ["LOCAL_PICKUP"]) => ({
  listing: {
    listingId: id,
    title,
    price,
    flags,
    locationName: "Houston, TX",
    image: { url: `https://images.offerup.com/${id}.jpg` },
  },
});

describe("parseOfferUpPage", () => {
  it("reads listings from the page data", () => {
    const listings = parseOfferUpPage(
      page([tile("a-1", "PS5 Slim", "450.00"), { notAListing: 1 }]),
    );
    expect(listings).toEqual([
      {
        id: "offerup:a-1",
        source: "offerup",
        title: "PS5 Slim",
        priceCents: 45_000,
        location: "Houston, TX",
        imageUrl: "https://images.offerup.com/a-1.jpg",
        url: "https://offerup.com/item/detail/a-1",
      },
    ]);
  });

  it("rejects foreign image hosts and odd ids, and dedupes", () => {
    const listings = parseOfferUpPage(
      page([
        {
          listing: {
            listingId: "b",
            title: "x",
            price: "1",
            image: { url: "https://evil.example/x.jpg" },
          },
        },
        { listing: { listingId: "../etc", title: "y", price: "1" } },
        { listing: { listingId: "b", title: "dupe", price: "1" } },
      ]),
    );
    expect(listings).toHaveLength(1);
    expect(listings?.[0]?.imageUrl).toBeNull();
  });

  it("returns null when the structure is missing", () => {
    expect(parseOfferUpPage("<html>blocked</html>")).toBeNull();
    expect(parseOfferUpPage(page([]).replace("looseTiles", "other"))).toBeNull();
  });
});

describe("buildDeals", () => {
  it("compares each console with the median ask of the same model", () => {
    const listings = parseOfferUpPage(
      page([
        tile("1", "PS5 Slim console", "500"),
        tile("2", "PS5 Slim console", "400"),
        tile("3", "PS5 Slim console", "300"),
        tile("4", "ps5 controller", "40"),
      ]),
    )!;
    const { consoles, others, models } = buildDeals(listings);
    expect(models).toEqual([{ slug: "playstation-5-slim", count: 3, medianCents: 40_000 }]);
    expect(consoles.map((l) => l.id)).toEqual(["offerup:3", "offerup:2", "offerup:1"]);
    expect(consoles[0]?.belowMedianPercent).toBe(25);
    expect(others.map((l) => l.id)).toEqual(["offerup:4"]);
  });
});

describe("parseCraigslistPage", () => {
  const item = (href: string, title: string, price: string, location: string) => `
    <li class="cl-static-search-result" title="${title}">
      <a href="${href}">
        <div class="title">${title}</div>
        <div class="details"><div class="price">${price}</div>
        <div class="location">
          ${location}
        </div></div>
      </a>
    </li>`;
  const page = (items: string) => `<ol class="cl-static-search-results">${items}</ol>`;

  it("reads title, price, place and link", () => {
    const listings = parseCraigslistPage(
      page(
        item(
          "https://www.craigslist.org/view/d/houston-sony-ps5/wC2qM32cdAcU4doYPaQzTd",
          "Sony PS5 disc &amp; 2 controllers",
          "$550",
          "houston tx (galleria)",
        ),
      ),
    );
    expect(listings).toEqual([
      {
        id: "craigslist:wC2qM32cdAcU4doYPaQzTd",
        source: "craigslist",
        title: "Sony PS5 disc & 2 controllers",
        priceCents: 55_000,
        location: "Galleria · Houston, TX",
        imageUrl: null,
        url: "https://www.craigslist.org/view/d/houston-sony-ps5/wC2qM32cdAcU4doYPaQzTd",
      },
    ]);
  });

  it("skips foreign links and returns null without the result list", () => {
    expect(
      parseCraigslistPage(page(item("https://evil.example/view/abc123", "PS5", "$1", "x"))),
    ).toEqual([]);
    expect(parseCraigslistPage("<html>blocked</html>")).toBeNull();
  });

  it("tidies locations and keeps odd ones as-is", () => {
    expect(tidyLocation("seattle wa")).toBe("Seattle, WA");
    expect(tidyLocation("Downtown")).toBe("Downtown");
    expect(tidyLocation("  ")).toBeNull();
  });
});
