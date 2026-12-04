/**
 * Returns a same-origin relative path safe to redirect to, or the fallback.
 * Prevents open-redirect attacks via `?next=https://evil.example`.
 */
export function safeRedirectPath(next: unknown, fallback = "/dashboard"): string {
  if (typeof next !== "string" || next.length === 0 || next.length > 512) return fallback;
  // Must be a relative path starting with a single slash (not `//host` or `/\host`).
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  // Reject control characters and backslashes that browsers may normalise.
  if (/[\u0000-\u001f\\]/.test(next)) return fallback;
  return next;
}
