﻿"use client";

import type { DashboardRole } from "@/types/dashboard";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import DashboardSidebar from "@/components/layout/sidebar";
import DashboardHeader from "@/components/layout/dashboard-header";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getDashboardRoute, ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";


interface DashboardShellProps {
  children: React.ReactNode;
  role: DashboardRole;
}

export default function DashboardShell({
  children,
  role,
}: DashboardShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isPending } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const userRole = (
    (user as (typeof user & { role?: string }) | null)?.role ?? ""
  ).toLowerCase();

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      const nextPath = pathname
        ? `${pathname}${window.location.search}`
        : "";
      const next = nextPath ? `?next=${encodeURIComponent(nextPath)}` : "";
      router.replace(`${ROUTES.LOGIN}${next}`);
      return;
    }

    if (!userRole || userRole !== role) {
      router.replace("/forbidden");
    }
  }, [isPending, user, userRole, role, pathname, router]);

  const closeSidebar = () => setMobileOpen(false);

  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Loader2 className="size-6 animate-spin" />
        </div>
        <p className="text-sm font-medium text-muted-foreground">
          Loading your workspace...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background">
        <Loader2 className="size-6 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Redirecting to sign in...
        </p>
      </div>
    );
  }

  if (!userRole || userRole !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" />
          </div>
          <h1 className="text-xl font-bold text-heading">Access Denied</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your account does not have permission to open this dashboard.
          </p>
          <Button
            className="mt-6"
            onClick={() => router.replace(getDashboardRoute(userRole))}
          >
            Go to my dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative isolate min-h-screen bg-background">
      <Suspense
        fallback={
          <aside className="fixed inset-y-0 left-0 z-50 hidden w-[260px] border-r border-sidebar-border bg-sidebar md:block" />
        }
      >
        <DashboardSidebar
          mobileOpen={mobileOpen}
          onNavigate={closeSidebar}
          role={role}
        />
      </Suspense>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close sidebar overlay"
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] md:hidden"
        />
      )}

      <div className="relative z-10 min-h-screen md:pl-[260px]">
        <DashboardHeader
          onMenuClick={() => setMobileOpen(true)}
          role={role}
        />

        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

