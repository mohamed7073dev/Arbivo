import { cn } from "@/lib/utils";

function Progress({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}
    >
      <div
        className={cn("h-full rounded-full", clamped >= 90 ? "bg-warning" : "bg-primary")}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export { Progress };
