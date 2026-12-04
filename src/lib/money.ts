/**
 * Money helpers. All monetary values are stored and computed as INTEGER MINOR UNITS
 * (cents for USD) to avoid floating-point rounding errors. Conversion to/from
 * human-readable strings only happens at the edges (forms and display).
 */

/** Upper bound for any single money input: $10,000,000.00. */
export const MAX_MONEY_CENTS = 1_000_000_000;

const MONEY_PATTERN = /^\d{1,10}(\.\d{0,2})?$/;

/**
 * Parses a user-entered decimal string ("1,299.5", "$20", "0.99") into cents.
 * Returns null for empty, negative, malformed, or >2-decimal input.
 */
export function parseMoneyToCents(input: string): number | null {
  const cleaned = input.trim().replace(/^\$/, "").replace(/,/g, "");
  if (cleaned === "" || !MONEY_PATTERN.test(cleaned)) return null;
  const [whole, fraction = ""] = cleaned.split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(cents) || cents > MAX_MONEY_CENTS) return null;
  return cents;
}

/** Converts cents to a plain decimal string for form inputs ("1299.50"). */
export function centsToDecimalString(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

const formatters = new Map<string, Intl.NumberFormat>();

/** Formats cents for display, e.g. 129950 → "$1,299.50", -500 → "-$5.00". */
export function formatCents(cents: number, currency = "USD"): string {
  let fmt = formatters.get(currency);
  if (!fmt) {
    fmt = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    formatters.set(currency, fmt);
  }
  return fmt.format(cents / 100);
}

/** Formats a percentage value (already ×100) with two decimals, e.g. 12.3456 → "12.35%". */
export function formatPercent(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}%`;
}

/**
 * Rounds half away from zero to an integer. Used for minor-unit rounding so that
 * positive and negative amounts round symmetrically.
 */
export function roundHalfAwayFromZero(value: number): number {
  return Math.sign(value) * Math.round(Math.abs(value));
}
