import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
}

export default function RouteGroupLayout({ children }: LayoutProps) {
  return <>{children}</>;
}