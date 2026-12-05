import Link from "next/link";
import { cn } from "@/lib/utils";

/** Arbivo mark: an upward "A" chevron — a simple, original placeholder mark. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("size-7", className)}>
      <rect width="32" height="32" rx="8" fill="#0A0A0A" />
      <rect x="0.5" y="0.5" width="31" height="31" rx="7.5" fill="none" stroke="#2A2A2A" />
      <path
        d="M8 23 L16 8 L24 23"
        fill="none"
        stroke="#C6F135"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M11.5 17.5 H20.5" stroke="#F5F3EE" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/** Text wordmark used in navigation. */
export function Logo({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 rounded-md font-semibold", className)}
      aria-label="Arbivo home"
    >
      <LogoMark />
      <span className="text-[1.05rem] tracking-tight">
        arbi<span className="text-primary">vo</span>
      </span>
    </Link>
  );
}
