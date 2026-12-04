import type { Metadata } from "next";
import { Bookmark } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/page-parts";

export const metadata: Metadata = { title: "Watchlist" };

export default function WatchlistPage() {
  return (
    <ComingSoon
      icon={Bookmark}
      phase="Phase 5"
      title="Watchlist"
      description="Track products and listings you're interested in and get notified when prices move."
      bullets={[
        "Save products and listings to watch",
        "Price drop alerts",
        "Target purchase prices",
        "Notes and tags",
      ]}
    />
  );
}
