"use client";

import { useEffect, useRef, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, MapPin } from "lucide-react";
import { NativeSelect } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { DealSort } from "@/lib/sources/deals";
import { OFFERUP_TOPICS, type OfferUpTopic } from "@/lib/sources/offerup/topics";

const CITY_KEY = "arbivo:deals:city";

const SORTS: { value: DealSort; label: string }[] = [
  { value: "deals", label: "Best deals first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "recent", label: "OfferUp order" },
];

export function DealFilters({
  cities,
  city,
  topic,
  availableTopics,
  sort,
  cityFromUrl,
}: {
  cities: { slug: string; name: string }[];
  city: string;
  topic: OfferUpTopic;
  availableTopics: OfferUpTopic[];
  sort: DealSort;
  cityFromUrl: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const activeTab = useRef<HTMLButtonElement>(null);

  // Keep the selected console visible in the scrollable tab row on small screens.
  useEffect(() => {
    activeTab.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [topic]);

  const go = (next: { city?: string; topic?: string; sort?: string }) => {
    const params = new URLSearchParams({
      city: next.city ?? city,
      console: next.topic ?? topic,
      sort: next.sort ?? sort,
    });
    startTransition(() => router.push(`${pathname}?${params.toString()}`, { scroll: false }));
  };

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

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 rounded-xl border border-border bg-card p-4">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="grid gap-2">
          <Label htmlFor="deal-city" className="flex items-center gap-1.5">
            <MapPin className="size-3.5" aria-hidden /> City
          </Label>
          <NativeSelect id="deal-city" value={city} onChange={(e) => go({ city: e.target.value })}>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </NativeSelect>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="deal-sort">Sort</Label>
          <NativeSelect id="deal-sort" value={sort} onChange={(e) => go({ sort: e.target.value })}>
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </NativeSelect>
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
                title={available ? undefined : "OfferUp has no page for this console in this city"}
                onClick={() => go({ topic: t.key })}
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
        <span aria-live="polite" className="shrink-0 text-xs text-muted-foreground">
          {pending && (
            <span className="flex items-center gap-1.5">
              <Loader2 className="size-3.5 animate-spin" aria-hidden /> Loading
            </span>
          )}
        </span>
      </div>
    </div>
  );
}
