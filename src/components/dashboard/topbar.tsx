"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Globe, MenuIcon, Search } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { titleForPath } from "@/config/dashboard-nav";
import { SidebarNav } from "./sidebar-nav";

export function Topbar({ userArea }: { userArea: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur sm:px-6">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="-ml-2 lg:hidden"
            aria-label="Open navigation"
          >
            <MenuIcon />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" aria-describedby={undefined}>
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <div className="flex h-16 items-center border-b border-border px-5">
            <Logo href="/dashboard" />
          </div>
          <SidebarNav onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <h1 className="min-w-0 truncate text-base font-semibold sm:text-lg">
        {titleForPath(pathname)}
      </h1>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <div className="relative hidden md:block">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            disabled
            placeholder="Search (coming soon)"
            aria-label="Search (coming soon)"
            className="h-9 w-56 rounded-md border border-border bg-card pr-3 pl-9 text-sm placeholder:text-muted-foreground disabled:cursor-not-allowed lg:w-72"
          />
        </div>
        <Button asChild variant="ghost" size="icon" aria-label="Notifications">
          <Link href="/dashboard/notifications">
            <Bell />
          </Link>
        </Button>
        {/* Icon-only on phones (next to the bell); labeled on wider screens (next to the plan badge). */}
        <Button
          asChild
          variant="ghost"
          className="size-10 px-0 sm:h-10 sm:w-auto sm:gap-1.5 sm:px-3"
          title="Arbivo website"
        >
          <Link href="/" aria-label="Arbivo website">
            <Globe aria-hidden />
            <span className="hidden sm:inline">Website</span>
          </Link>
        </Button>
        {userArea}
      </div>
    </header>
  );
}
