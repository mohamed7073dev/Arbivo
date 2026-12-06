"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { Input, NativeSelect } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { DealSort } from "@/lib/sources/deals";
import { OFFERUP_TOPICS, type CityOption, type OfferUpTopic } from "@/lib/sources/offerup/topics";

const CITY_KEY = "arbivo:deals:city";

const SORTS: { value: DealSort; label: string }[] = [
  { value: "deals", label: "Best deals" },
  { value: "price-asc", label: "Lowest price" },
  { value: "price-desc", label: "Highest price" },
  { value: "recent", label: "Newest" },
];

type Query = { city: string; console: string; sort: string; q: string };

export function DealFilters({
  states,
  cities,
  city,
  topic,
  availableTopics,
  sort,
  query,
  cityFromUrl,
}: {
  states: { code: string; name: string }[];
  cities: CityOption[];
  city: string;
  topic: OfferUpTopic;
  availableTopics: OfferUpTopic[];
  sort: DealSort;
  query: string;
  cityFromUrl: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const activeTab = useRef<HTMLButtonElement>(null);

  const currentState = cities.find((c) => c.slug === city)?.state ?? "";
  const [state, setState] = useState(currentState);
  const [text, setText] = useState(query);
  const stateCities = useMemo(() => cities.filter((c) => c.state === state), [cities, state]);

  // Follow the URL when it changes (back/forward, restored city).
  const [synced, setSynced] = useState({ state: currentState, query });
  if (synced.state !== currentState || synced.query !== query) {
    setSynced({ state: currentState, query });
    setState(currentState);
    setText(query);
  }

  const go = (next: Partial<Query>, replace = false) => {
    const merged: Query = { city, console: topic, sort, q: query, ...next };
    const params = new URLSearchParams();
    params.set("city", merged.city);
    params.set("console", merged.console);
    if (merged.sort !== "deals") params.set("sort", merged.sort);
    if (merged.q.trim()) params.set("q", merged.q.trim());
    const url = `${pathname}?${params.toString()}`;
    startTransition(() =>
      replace ? router.replace(url, { scroll: false }) : router.push(url, { scroll: false }),
    );
  };

  // Search as you type, after a short pause.
  useEffect(() => {
    if (text.trim() === query.trim()) return;
    const id = setTimeout(() => go({ q: text }, true), 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  // Keep the selected console visible in the scrollable tab row on small screens.
  useEffect(() => {
    activeTab.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [topic]);

  // Remember the last city on this device, and restore it when the URL doesn't name one.
  useEffect(() => {
    try {
      if (cityFromUrl) {
        localStorage.setItem(CITY_KEY, city);
        return;
      }
      const saved = localStorage.getItem(CITY_KEY);
      if (saved && saved !== city && cities.some((c) => c.slug === saved)) {
        router.replace(`${pathname}?city=${encodeURIComponent(saved)}&console=${topic}`);
      }
    } catch {
      // Storage unavailable (private mode): the URL still works.
    }
  }, [city, cityFromUrl, cities, pathname, router, topic]);

  const cityPicked = stateCities.some((c) => c.slug === city);

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[12rem_14rem_minmax(0,1fr)]">
        <div className="grid gap-1.5">
          <Label htmlFor="deal-state">State</Label>
          <NativeSelect id="deal-state" value={state} onChange={(e) => setState(e.target.value)}>
            {states.map((s) => (
              <option key={s.code} value={s.code}>
                {s.name}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="grid gap-1.5">
          <Label htmlFor="deal-city">City</Label>
          <NativeSelect
            id="deal-city"
            value={cityPicked ? city : ""}
            onChange={(e) => e.target.value && go({ city: e.target.value, q: "" })}
            className={cn(!cityPicked && "border-primary/60")}
          >
            {!cityPicked && <option value="">Choose a city</option>}
            {stateCities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.city}
              </option>
            ))}
          </NativeSelect>
        </div>

        <div className="col-span-2 grid gap-1.5 lg:col-span-1">
          <Label htmlFor="deal-search">Search</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="deal-search"
              type="search"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && go({ q: text }, true)}
              placeholder="Slim, 1TB, bundle…"
              autoComplete="off"
              className="px-9 [&::-webkit-search-cancel-button]:hidden"
            />
            {text && (
              <button
                type="button"
                onClick={() => {
                  setText("");
                  go({ q: "" }, true);
                }}
                className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <X className="size-4" aria-hidden />
                <span className="sr-only">Clear search</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div
          role="tablist"
          aria-label="Console"
          className="-mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 pb-1"
        >
          {OFFERUP_TOPICS.map((t) => {
            const available = availableTopics.includes(t.key);
            const active = t.key === topic;
            return (
              <button
                key={t.key}
                ref={active ? activeTab : undefined}
                type="button"
                role="tab"
                aria-selected={active}
                disabled={!available}
                title={available ? undefined : "Not available in this city"}
                onClick={() => go({ console: t.key })}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                  !available && "cursor-not-allowed opacity-40 hover:border-border",
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        {pending && (
          <Loader2
            className="size-4 shrink-0 animate-spin text-muted-foreground"
            aria-label="Loading"
          />
        )}
      </div>
    </div>
  );
}

/** Compact sort control shown on the results line. */
export function SortSelect({ sort }: { sort: DealSort }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="sr-only sm:not-sr-only">Sort</span>
      <NativeSelect
        value={sort}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString());
          if (e.target.value === "deals") params.delete("sort");
          else params.set("sort", e.target.value);
          startTransition(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
        }}
        className="h-8 w-auto py-0 pr-8 text-sm"
      >
        {SORTS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}
