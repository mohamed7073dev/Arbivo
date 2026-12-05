import { HOME_STEPS } from "@/config/marketing";
import { Band } from "./primitives";
import { Reveal } from "../reveal";

export function Steps() {
  return (
    <Band
      id="how-it-works"
      tone="light"
      eyebrow="How it works"
      title="Three steps to a smarter flip."
    >
      <Reveal>
        <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
          {HOME_STEPS.map((step, i) => (
            <li key={step.title} className="border-t-2 border-foreground pt-6">
              <span className="text-sm font-semibold text-muted-foreground tabular">0{i + 1}</span>
              <h3 className="mt-3 text-4xl font-semibold tracking-tighter">{step.title}.</h3>
              <p className="mt-3 max-w-xs text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </Band>
  );
}
