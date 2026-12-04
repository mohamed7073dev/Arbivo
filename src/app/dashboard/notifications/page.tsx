import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { ComingSoon } from "@/components/dashboard/page-parts";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <ComingSoon
      icon={Bell}
      phase="Phase 5"
      title="Notifications"
      description="You have no notifications. Deal alerts and account notices will appear here once notifications launch."
      bullets={[
        "New deals matching saved searches",
        "Price drops on watched items",
        "Usage limit reminders",
        "Account and billing notices",
      ]}
    />
  );
}
