import { ArrowRight } from "lucide-react";
import { CATEGORY_SHOWCASE } from "@/config/marketing";
import { cn } from "@/lib/utils";
import { Band, StatusPill } from "./primitives";
import { Reveal } from "../reveal";

export function CategoryShowcase() {
  const [featured, ...planned] = CATEGORY_SHOWCASE;
  const FeaturedIcon = featured.icon;
  return (
    <Band
      id="categories"
      eyebrow="Categories"
      title="Your niche. Your advantage."
      description="Go deep where you already know the market. Arbivo starts with gaming consoles and expands category by category."
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_1.4fr]">
        <Reveal>
          <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-primary p-7 text-primary-foreground sm:p-8">
            <FeaturedIcon
              className="pointer-events-none absolute -top-4 -right-4 size-40 opacity-15"
              aria-hidden
            />
            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-primary-foreground px-2.5 py-1 text-[11px] font-semibold text-primary">
              Available now
            </span>
            <h3 className="mt-6 text-3xl font-semibold tracking-tight">{featured.name}</h3>
            <p className="mt-2 max-w-sm opacity-80">{featured.description}</p>
            <p className="mt-auto pt-10 text-sm font-medium">
              <span className="opacity-70">Included in </span>
              {featured.tier}
            </p>
          </div>
        </Reveal>
        <Reveal delay={100}>
          <ul className="grid h-full grid-cols-2 gap-4 sm:grid-cols-3 [&>li]:min-w-0">
            {planned.map(({ icon: Icon, name, description, tier, status }) => (
              <li key={name} className="flex flex-col rounded-3xl border border-border bg-card p-5">
                <Icon className="size-6 text-muted-foreground" aria-hidden />
                <p className="mt-6 font-semibold">{name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{description}</p>
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
                  <TierTag tier={tier} />
                  <StatusPill status={status} />
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
        <ArrowRight className="size-4" aria-hidden />
        Planned categories are not available yet. Elite will include every current and future
        category.
      </p>
    </Band>
  );
}

function TierTag({ tier }: { tier: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-[11px] font-semibold",
        tier === "Elite" ? "bg-foreground text-background" : "bg-secondary text-foreground",
      )}
    >
      {tier}
    </span>
  );
}
