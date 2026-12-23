import type { ReactNode } from "react";
import DashboardShell from "@/components/layout/dashboard-shell";

interface LayoutProps {
  children: ReactNode;
}

export default function OperatorLayout({ children }: LayoutProps) {
  return <DashboardShell role="operator">{children}</DashboardShell>;
}
