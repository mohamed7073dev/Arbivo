import Link from "next/link";
import { ArrowRight, Check, Clock } from "lucide-react";
import { CATEGORY_OVERVIEW, FAQ, FEATURE_CARDS, HOW_IT_WORKS } from "@/config/marketing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function StatusBadge({ status }: { status: "available" | "planned" }) {
  return status === "available" ? (
    <Badge variant="positive">
      <Check aria-hidden /> Available now
    </Badge>
  ) : (
    <Badge variant="neutral">
      <Clock aria-hidden /> Coming later
    </Badge>
  );
}

export function FeatureGrid({ limit }: { limit?: number }) {
  const items = limit ? FEATURE_CARDS.slice(0, limit) : FEATURE_CARDS;
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map(({ icon: Icon, title, description, status }) => (
        <li key={title} className="flex flex-col rounded-xl border border-border bg-card p-5">
          <div className="flex items-start justify-between gap-2">
            <span className="grid size-9 place-items-center rounded-lg border border-border bg-background text-primary">
              <Icon className="size-4" aria-hidden />
            </span>
            <StatusBadge status={status} />
          </div>
          <h3 className="mt-4 font-medium">{title}</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
        </li>
      ))}
    </ul>
  );
}

export function CategoryGrid() {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {CATEGORY_OVERVIEW.map(({ icon: Icon, name, plan, status }) => (
        <li
          key={name}
          className={`rounded-xl border p-4 ${status === "available" ? "border-primary/40 bg-primary/5" : "border-border bg-card"}`}
        >
          <Icon
            className={`size-5 ${status === "available" ? "text-primary" : "text-muted-foreground"}`}
            aria-hidden
          />
          <p className="mt-3 text-sm font-medium">{name}</p>
          <p className="mt-1 text-xs text-muted-foreground">{plan}</p>
          <div className="mt-3">
            <StatusBadge status={status} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function HowItWorksSteps() {
  return (
    <ol className="grid gap-4 md:grid-cols-5">
      {HOW_IT_WORKS.map((step, i) => (
        <li key={step.title} className="rounded-xl border border-border bg-card p-5">
          <span className="grid size-8 place-items-center rounded-full border border-primary/40 bg-primary/10 text-sm font-semibold text-primary tabular">
            {i + 1}
          </span>
          <h3 className="mt-4 font-medium">{step.title}</h3>
          <p className="mt-1.5 text-sm text-muted-foreground">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}

export function FaqList({ limit }: { limit?: number }) {
  const items = limit ? FAQ.slice(0, limit) : FAQ;
  return (
    <div className="divide-y divide-border rounded-xl border border-border bg-card">
      {items.map((item) => (
        <details
          key={item.q}
          className="group px-5 py-4 [&_summary::-webkit-details-marker]:hidden"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md font-medium">
            {item.q}
            <span
              className="text-muted-foreground transition-transform group-open:rotate-45"
              aria-hidden
            >
              +
            </span>
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FinalCta() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-card p-8 sm:p-10 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Know your numbers before you buy.
            </h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Create a free Preview account and run your first profit analysis in under a minute.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/register">
              Get Started <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
