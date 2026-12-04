import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { SidebarNav } from "@/components/dashboard/sidebar-nav";
import { Topbar } from "@/components/dashboard/topbar";
import { UserArea } from "@/components/dashboard/user-area";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s · Arbivo" },
  robots: { index: false, follow: false },
};

/**
 * Static shell (sidebar + top bar). Anything that reads the session streams in
 * behind <Suspense>. Access is enforced by src/proxy.ts AND by every data function
 * (requireUser), never by the layout alone.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-card/40 lg:flex">
        <div className="flex h-16 items-center border-b border-border px-5">
          <Logo href="/dashboard" />
        </div>
        <SidebarNav />
      </aside>
      <div className="flex min-w-0 flex-col">
        <Topbar
          userArea={
            <Suspense fallback={<Skeleton className="size-9 rounded-full" />}>
              <UserArea />
            </Suspense>
          }
        />
        <main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
