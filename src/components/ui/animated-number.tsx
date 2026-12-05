"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Smoothly tweens between numeric values (e.g. cents) and renders them with `format`.
 * The animated text is hidden from assistive technology; the final value is exposed
 * once via a visually hidden span so screen readers don't hear every frame.
 */
export function AnimatedNumber({
  value,
  format,
  duration = 450,
  className,
}: {
  value: number;
  format: (value: number) => string;
  duration?: number;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const displayRef = useRef(value);

  useEffect(() => {
    const from = displayRef.current;
    if (from === value) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ms = reduce ? 0 : duration;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = ms > 0 ? Math.min(1, (now - start) / ms) : 1;
      const eased = 1 - Math.pow(1 - t, 3);
      const next = t === 1 ? value : Math.round(from + (value - from) * eased);
      displayRef.current = next;
      setDisplay(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return (
    <span className={className}>
      <span aria-hidden>{format(display)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
