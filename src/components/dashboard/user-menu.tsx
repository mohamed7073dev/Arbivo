"use client";

import { useTransition } from "react";
import Link from "next/link";
import { CreditCard, Globe, LifeBuoy, LogOut, Settings } from "lucide-react";
import { signOut } from "@/lib/auth/actions";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2);
  return letters.toUpperCase() || "?";
}

export function UserMenu({
  displayName,
  email,
  planName,
}: {
  displayName: string;
  email: string | null;
  planName: string;
}) {
  const [, startTransition] = useTransition();
  return (
    <div className="flex items-center gap-2">
      <Link
        href="/dashboard/subscription"
        className="hidden rounded-full sm:block"
        aria-label={`Current plan: ${planName}`}
      >
        <Badge variant="default">{planName}</Badge>
      </Link>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger
          className="grid size-9 place-items-center rounded-full border border-border bg-secondary text-xs font-semibold outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Open account menu"
        >
          {initialsFor(displayName)}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>
            <p className="truncate font-medium">{displayName}</p>
            {email && <p className="truncate text-xs font-normal text-muted-foreground">{email}</p>}
            <p className="mt-1 text-xs font-normal text-muted-foreground sm:hidden">
              Plan: {planName}
            </p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/dashboard/settings">
              <Settings /> Account settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/dashboard/subscription">
              <CreditCard /> Subscription
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/dashboard/help">
              <LifeBuoy /> Help & support
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/">
              <Globe /> Arbivo website
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => startTransition(() => signOut())}>
            <LogOut /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
