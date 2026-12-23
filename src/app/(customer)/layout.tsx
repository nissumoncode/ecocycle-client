import type { ReactNode } from "react";
import DashboardShell from "@/components/layout/dashboard-shell";

interface LayoutProps {
  children: ReactNode;
}

export default function CustomerLayout({ children }: LayoutProps) {
  return <DashboardShell role="customer">{children}</DashboardShell>;
}
