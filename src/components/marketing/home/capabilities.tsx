import { Bell, Bookmark, Boxes, Layers, ScanSearch, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Band, StatusPill } from "./primitives";
import { Reveal } from "../reveal";

/**
 * Secondary capabilities in a bento layout. Watchlist and notifications get the most
 * room; supporting items are smaller. Everything here is planned and labeled so.
 */
export function Capabilities() {
  return (
    <Band
      id="more"
      tone="light"
      eyebrow="Coming to Arbivo"
      title="More than just finding deals."
      description="The tools that turn one good flip into a repeatable side business."
    >
      <Reveal>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4 md:grid-rows-[auto_auto_auto]">
          <Tile
            className="md:col-span-2 md:row-span-2"
            icon={Bookmark}
            title="Watchlist"
            description="Track items you're interested in and see when the numbers start to work."
          >
            <WatchlistVisual />
          </Tile>
          <Tile
            className="md:col-span-2"
            icon={Bell}
            title="Deal notifications"
            description="Get alerted the moment a listing matches your criteria."
          >
            <div className="theme-dark mt-5 flex items-center gap-3 rounded-2xl border border-border bg-background p-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
                <Bell className="size-4" aria-hidden />
              </span>
              <div className="min-w-0 text-sm">
                <p className="truncate font-medium">New match: Steam Deck 512GB</p>
                <p className="truncate text-xs text-muted-foreground">
                  Example alert · potential profit above your $40 target
                </p>
              </div>
            </div>
          </Tile>
          <Tile
            icon={Boxes}
            title="Inventory"
            description="Know what you bought and what's still on the shelf."
          />
          <Tile
            icon={TrendingUp}
            title="Profit tracking"
            description="See what you actually earned after every sale."
          />
          <Tile
            className="md:col-span-2"
            icon={ScanSearch}
            title="Smart product identification"
            description="Identify the exact model and edition from a title or photo."
            compact
          />
          <Tile
            className="md:col-span-2"
            icon={Layers}
            title="Multiple product categories"
            description="Expand beyond consoles into electronics, tools, cameras and collectibles."
            compact
          />
        </div>
      </Reveal>
    </Band>
  );
}

function Tile({
  icon: Icon,
  title,
  description,
  className,
  children,
  compact,
}: {
  icon: typeof Bell;
  title: string;
  description: string;
  className?: string;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-3xl border border-border bg-card p-6 transition-transform duration-300 hover:-translate-y-0.5",
        compact && "md:flex-row md:items-center md:gap-5",
        className,
      )}
    >
      <div className={cn("flex items-start justify-between gap-3", compact && "md:contents")}>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary">
          <Icon className="size-5" aria-hidden />
        </span>
        <StatusPill status="planned" className={cn(compact && "md:order-last md:ml-auto")} />
      </div>
      <div className={cn("mt-5", compact && "md:mt-0")}>
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}

const WATCH = [
  { name: "Nintendo Switch 2", target: "$380", status: "Watching" },
  { name: "PlayStation 5 Pro", target: "$520", status: "Below target" },
  { name: "Xbox Series X", target: "$300", status: "Watching" },
];

function WatchlistVisual() {
  return (
    <div className="theme-dark mt-6 flex-1 rounded-2xl border border-border bg-background p-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Watching 3 items</span>
        <span className="rounded-full border border-warning/40 px-2 py-0.5 text-[10px] font-semibold text-warning uppercase">
          Example
        </span>
      </div>
      <ul className="mt-3 grid gap-2">
        {WATCH.map((w) => {
          const hit = w.status === "Below target";
          return (
            <li
              key={w.name}
              className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2.5 text-sm"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{w.name}</p>
                <p className="text-xs text-muted-foreground">Buy target {w.target}</p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
                  hit ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {w.status}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
