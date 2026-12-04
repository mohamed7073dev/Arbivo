import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/page-parts";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <ComingSoon
      icon={BarChart3}
      phase="Phase 5"
      title="Analytics"
      description="Understand which categories, sources and price ranges earn you the most."
      bullets={["Profit over time", "ROI by category", "Average days to sell", "Expense breakdown"]}
    />
  );
}
