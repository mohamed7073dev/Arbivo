import { CheckCircle2, Clock, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getCategories, leafCategories } from "@/lib/data/catalog";
import { categoryAccess } from "@/lib/entitlements/rules";
import type { Entitlements } from "@/lib/entitlements/schema";

/** Lists every leaf category with the user's access state (unlocked / preview / locked). */
export async function CategoryAccessList({
  entitlements,
  compact = false,
}: {
  entitlements: Entitlements;
  compact?: boolean;
}) {
  const categories = leafCategories(await getCategories());
  if (categories.length === 0) {
    return <p className="text-sm text-muted-foreground">Categories are unavailable right now.</p>;
  }
  const sorted = [...categories].sort((a, b) => {
    const rank = (id: string) => (categoryAccess(entitlements, id) ? 0 : 1);
    return rank(a.id) - rank(b.id) || a.sort_order - b.sort_order;
  });
  const shown = compact ? sorted.slice(0, 6) : sorted;

  return (
    <ul className="divide-y divide-border">
      {shown.map((c) => {
        const access = categoryAccess(entitlements, c.id);
        return (
          <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              {access ? (
                <CheckCircle2 className="size-4 shrink-0 text-positive" aria-hidden />
              ) : (
                <Lock className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              )}
              <span className={access ? "" : "text-muted-foreground"}>{c.name}</span>
              <span className="sr-only">{access ? "(unlocked)" : "(locked)"}</span>
            </span>
            <span className="flex shrink-0 gap-1.5">
              {c.availability === "planned" && (
                <Badge variant="neutral">
                  <Clock aria-hidden /> Coming later
                </Badge>
              )}
              {access === "preview" && <Badge variant="warning">Preview</Badge>}
              {!access && <Badge variant="outline">Upgrade</Badge>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
