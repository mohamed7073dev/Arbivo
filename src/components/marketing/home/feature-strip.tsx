import { CORE_FEATURES } from "@/config/marketing";
import { StatusPill } from "./primitives";

/** The three primary capabilities, directly under the hero. */
export function FeatureStrip() {
  return (
    <section aria-label="Core capabilities" className="border-y border-border">
      <ul className="mx-auto grid max-w-6xl divide-y divide-border px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0">
        {CORE_FEATURES.map(({ icon: Icon, title, description, status }) => (
          <li key={title} className="flex gap-4 py-8 md:px-8 md:first:pl-0 md:last:pr-0">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Icon className="size-5" aria-hidden />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{title}</h2>
                <StatusPill status={status} />
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
