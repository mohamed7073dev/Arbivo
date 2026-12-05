import Link from "next/link";
import { ArrowRight, Check, Clock } from "lucide-react";
import { CATEGORY_OVERVIEW, FAQ, FEATURE_CARDS, HOW_IT_WORKS } from "@/config/marketing";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function StatusBadge({ status }: { status: "available" | "planned" }) {
  return status === "available" ? (
    <Badge variant="positive">
      <Check aria-hidden /> Available now
    </Badge>
  ) : (
    <Badge variant="neutral">
      <Clock aria-hidden /> Coming soon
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
    <Accordion type="single" collapsible className="border-t border-border">
      {items.map((item, i) => (
        <AccordionItem key={item.q} value={`faq-${i}`}>
          <AccordionTrigger className="text-base sm:text-lg">{item.q}</AccordionTrigger>
          <AccordionContent className="text-base">{item.a}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}

export function FinalCta() {
  return (
    <section className="theme-lime">
      <div className="mx-auto flex max-w-6xl flex-col items-start gap-10 px-4 py-24 sm:px-6 sm:py-32 md:flex-row md:items-end md:justify-between">
        <h2 className="max-w-3xl text-5xl leading-[0.98] font-semibold tracking-tighter text-balance sm:text-7xl">
          Your next opportunity is out there.
        </h2>
        <Button asChild size="lg" className="h-14 shrink-0 rounded-full px-8 text-base">
          <Link href="/register">
            Get Started for Free <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
