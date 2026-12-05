"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DASHBOARD_NAV_GROUPS,
  SECONDARY_NAV,
  WEBSITE_LINK,
  isActivePath,
  type NavItem,
} from "@/config/dashboard-nav";
import { cn } from "@/lib/utils";

function NavLink({
  item,
  onNavigate,
  quiet,
}: {
  item: NavItem;
  onNavigate?: () => void;
  /** Items in the "Coming soon" group don't repeat the tag on every row. */
  quiet?: boolean;
}) {
  const pathname = usePathname();
  const active = isActivePath(pathname, item.href);
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
        active
          ? "bg-accent font-medium text-foreground"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
      )}
    >
      <Icon className={cn("size-4 shrink-0", active && "text-primary")} aria-hidden />
      <span className="flex-1 truncate">{item.label}</span>
      {item.soon && !quiet && (
        <span className="rounded border border-border px-1.5 py-px text-[10px] text-muted-foreground">
          Soon
        </span>
      )}
    </Link>
  );
}

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav aria-label="Dashboard" className="flex flex-1 flex-col gap-6 overflow-y-auto p-3">
      {DASHBOARD_NAV_GROUPS.map((group, i) => (
        <div key={group.label ?? i}>
          {group.label && (
            <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
              {group.label}
            </p>
          )}
          <ul className="grid gap-0.5">
            {group.items.map((item) => (
              <li key={item.href}>
                <NavLink
                  item={item}
                  onNavigate={onNavigate}
                  quiet={Boolean(group.label === "Coming soon")}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <ul className="mt-auto grid gap-0.5 border-t border-border pt-3">
        {SECONDARY_NAV.map((item) => (
          <li key={item.href}>
            <NavLink item={item} onNavigate={onNavigate} />
          </li>
        ))}
        <li>
          <NavLink item={WEBSITE_LINK} onNavigate={onNavigate} />
        </li>
      </ul>
    </nav>
  );
}
