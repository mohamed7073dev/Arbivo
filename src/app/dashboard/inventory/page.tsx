import type { Metadata } from "next";
import { Boxes } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/page-parts";

export const metadata: Metadata = { title: "Inventory" };

export default function InventoryPage() {
  return (
    <ComingSoon
      icon={Boxes}
      phase="Phase 5"
      title="Inventory management"
      description="Keep track of everything you've bought, what it cost, and where it's listed."
      bullets={[
        "Record purchases and costs",
        "Track listing status",
        "Mark items as sold",
        "Realized profit per item",
      ]}
    />
  );
}
