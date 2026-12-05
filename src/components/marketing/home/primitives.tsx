import { Check, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

export type Tone = "dark" | "light" | "lime";

const TONE_CLASS: Record<Tone, string> = {
  dark: "",
  light: "theme-light",
  lime: "theme-lime",
};

/** A full-width homepage band with generous spacing and an editorial heading. */
export function Band({
  id,
  tone = "dark",
  eyebrow,
  title,
  description,
  align = "left",
  children,
  className,
}: {
  id?: string;
  tone?: Tone;
  eyebrow?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={id && title ? `${id}-title` : undefined}
      className={cn("scroll-mt-16 py-20 sm:py-28", TONE_CLASS[tone], className)}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {title && (
          <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
            {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
            <h2
              id={id ? `${id}-title` : undefined}
              className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.05]"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-4 text-lg text-pretty text-muted-foreground">{description}</p>
            )}
          </div>
        )}
        {children && <div className={cn(title && "mt-14 sm:mt-16")}>{children}</div>}
      </div>
    </section>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Availability pill. Planned features are never shown as available. */
export function StatusPill({
  status,
  className,
}: {
  status: "available" | "planned";
  className?: string;
}) {
  return status === "available" ? (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-primary-foreground",
        className,
      )}
    >
      <Check className="size-3" aria-hidden /> Available now
    </span>
  ) : (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-muted-foreground",
        className,
      )}
    >
      <Clock className="size-3" aria-hidden /> Coming soon
    </span>
  );
}

/** A small product "window" used for interface previews. Always carbon. */
export function PreviewWindow({
  title,
  label,
  children,
  className,
}: {
  title: string;
  label?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "theme-dark overflow-hidden rounded-2xl border border-border bg-background shadow-[0_30px_80px_-30px_rgba(0,0,0,0.55)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex gap-1" aria-hidden>
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
          </span>
          <span className="text-xs font-medium text-muted-foreground">{title}</span>
        </div>
        {label}
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  );
}

/** Small "Example" / "Demo" tag for illustrative data. */
export function ExampleTag({ children = "Example data" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-warning uppercase">
      <span className="size-1.5 rounded-full bg-warning" aria-hidden />
      {children}
    </span>
  );
}
