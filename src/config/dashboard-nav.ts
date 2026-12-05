import {
  BarChart3,
  Bell,
  Bookmark,
  Boxes,
  Calculator,
  CreditCard,
  Globe,
  LayoutDashboard,
  LifeBuoy,
  Search,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Planned features show a "Soon" tag in navigation. */
  soon?: boolean;
};

/**
 * Navigation grouped by importance (progressive disclosure): the core tools first,
 * planned features collected under "Coming soon", account pages last.
 */
export const DASHBOARD_NAV_GROUPS: { label?: string; items: NavItem[] }[] = [
  {
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
      { href: "/dashboard/analyzer", label: "Product Analyzer", icon: Calculator },
      { href: "/dashboard/deals", label: "Deal Finder", icon: Search, soon: true },
    ],
  },
  {
    label: "Coming soon",
    items: [
      { href: "/dashboard/watchlist", label: "Watchlist", icon: Bookmark, soon: true },
      { href: "/dashboard/notifications", label: "Notifications", icon: Bell, soon: true },
      { href: "/dashboard/inventory", label: "Inventory", icon: Boxes, soon: true },
      { href: "/dashboard/analytics", label: "Analytics", icon: BarChart3, soon: true },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/dashboard/subscription", label: "Subscription", icon: CreditCard },
      { href: "/dashboard/settings", label: "Settings", icon: Settings },
    ],
  },
];

export const DASHBOARD_NAV: NavItem[] = DASHBOARD_NAV_GROUPS.flatMap((g) => g.items);

export const SECONDARY_NAV: NavItem[] = [
  { href: "/dashboard/help", label: "Help & Support", icon: LifeBuoy },
];

/** Way back to the public website; signed-in visitors there get a "Dashboard" button. */
export const WEBSITE_LINK: NavItem = { href: "/", label: "Arbivo website", icon: Globe };

const TITLES: Record<string, string> = {
  "/dashboard/analyzer/saved": "Saved Analyses",
  ...Object.fromEntries([...DASHBOARD_NAV, ...SECONDARY_NAV].map((i) => [i.href, i.label])),
};

/** Page title for the top bar, based on the current path. */
export function titleForPath(pathname: string): string {
  if (TITLES[pathname]) return TITLES[pathname];
  const match = Object.keys(TITLES)
    .filter((href) => pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
  return match ? TITLES[match] : "Dashboard";
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}
