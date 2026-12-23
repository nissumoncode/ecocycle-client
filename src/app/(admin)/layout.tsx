import type { ReactNode } from "react";
import DashboardShell from "@/components/layout/dashboard-shell";

interface LayoutProps {
  children: ReactNode;
}

export default function AdminGroupLayout({ children }: LayoutProps) {
  return <DashboardShell role="admin">{children}</DashboardShell>;
}
