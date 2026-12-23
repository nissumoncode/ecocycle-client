import type { Metadata } from "next";
import DashboardOverview from "@/features/dashboard/components/dashboard-overview";

export const metadata: Metadata = {
  title: "Customer Dashboard",
  description: "Manage your EcoCycle waste collection activities.",
};

export default function CustomerDashboardPage() {
  return <DashboardOverview />;
}
