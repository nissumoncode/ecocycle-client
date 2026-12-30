"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Recycle,
  CreditCard,
  UserRound,
  X,
  Truck,
  Home,
  Users,
  MapPin,
  Building2,
  FileBarChart,
  FolderKanban,
  Leaf,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { DashboardRole } from "@/types/dashboard";

interface SidebarProps {
  mobileOpen: boolean;
  onNavigate: () => void;
  role: DashboardRole;
}

const customerNavigation = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { title: "Request Pickup", href: "/dashboard/request-pickup", icon: Truck },
  { title: "My Requests", href: "/dashboard/requests", icon: ClipboardList },
  { title: "Payment History", href: "/dashboard/payments", icon: CreditCard },
  { title: "My Profile", href: "/dashboard/profile", icon: UserRound },
];

const operatorNavigation = [
  { title: "Overview", href: "/operator/dashboard", icon: LayoutDashboard },
  {
    title: "Assigned Requests",
    href: "/operator/requests",
    icon: ClipboardList,
  },
  {
    title: "Pickup & Collection",
    href: "/operator/requests?view=collection",
    icon: Truck,
  },
  { title: "Waste Recycling", href: "/operator/recycling", icon: Recycle },
  { title: "My Profile", href: "/operator/profile", icon: UserRound },
];

const adminNavigation = [
  { title: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Waste Categories", href: "/admin/categories", icon: FolderKanban },
  { title: "Operators", href: "/admin/operators", icon: Users },
  { title: "Platform Users", href: "/admin/users", icon: Users },
  { title: "Service Areas", href: "/admin/areas", icon: MapPin },
  {
    title: "Recycling Centers",
    href: "/admin/recycling-centers",
    icon: Building2,
  },
  {
    title: "Collection Requests",
    href: "/admin/requests",
    icon: ClipboardList,
  },
  { title: "Payments", href: "/admin/payments", icon: CreditCard },
  { title: "Reports", href: "/admin/reports", icon: FileBarChart },
  { title: "My Profile", href: "/admin/profile", icon: UserRound },
];

const navigationByRole: Record<DashboardRole, typeof customerNavigation> = {
  customer: customerNavigation,
  operator: operatorNavigation,
  admin: adminNavigation,
};

const roleSubtitle: Record<DashboardRole, string> = {
  customer: "Customer Portal",
  operator: "Operator Portal",
  admin: "Admin Console",
};

export default function DashboardSidebar({
  mobileOpen,
  onNavigate,
  role,
}: SidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isCollectionView = searchParams.get("view") === "collection";
  const navigation = navigationByRole[role];

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col overflow-hidden border-r border-emerald-400/15 bg-[#032f20] text-white shadow-2xl shadow-emerald-950/20 transition-transform duration-300 dark:border-border dark:bg-[#0f172a] md:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="pointer-events-none absolute -bottom-20 -left-24 size-72 rounded-full bg-emerald-500/20 blur-[90px] dark:bg-emerald-500/10" />
      <div className="pointer-events-none absolute -right-20 top-40 size-52 rounded-full bg-green-400/10 blur-[80px]" />

      <div className="relative flex h-[76px] shrink-0 items-center justify-between border-b border-white/10 px-5">
        <Link href="/" onClick={onNavigate} className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-green-600 text-white shadow-lg shadow-emerald-500/25">
            <Recycle className="size-6" strokeWidth={2.4} />
          </span>
          <span>
            <span className="block text-lg font-extrabold tracking-tight text-white">
              EcoCycle
            </span>
            <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-emerald-200/80">
              {roleSubtitle[role]}
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onNavigate}
          aria-label="Close sidebar"
          className="rounded-lg p-2 text-emerald-100 hover:bg-white/10 md:hidden"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="relative flex-1 overflow-y-auto px-3.5 py-6">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-200/60">
          Workspace
        </p>
        <nav className="space-y-1.5">
          {navigation.map((item) => {
            const active =
              role === "operator" && pathname === "/operator/requests"
                ? item.title ===
                  (isCollectionView
                    ? "Pickup & Collection"
                    : "Assigned Requests")
                : pathname === item.href ||
                  (item.href !== "/operator/dashboard" &&
                    item.href !== "/dashboard" &&
                    item.href !== "/admin/dashboard" &&
                    !item.href.includes("?") &&
                    pathname.startsWith(`${item.href}/`));

            const Icon = item.icon;

            return (
              <Link
                key={item.title}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 overflow-hidden rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-all duration-200",
                  active
                    ? "border border-emerald-300/60 bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-[0_6px_20px_rgba(16,185,129,0.28)]"
                    : "border border-transparent text-emerald-50/80 hover:border-white/10 hover:bg-white/[0.07] hover:text-white",
                )}
              >
                <Icon className="size-4.5 shrink-0" strokeWidth={2.1} />
                <span className="truncate">{item.title}</span>
                {active && (
                  <span className="ml-auto size-1.5 rounded-full bg-white shadow-[0_0_8px_white]" />
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="relative mt-auto p-3.5">
        <div className="relative overflow-hidden rounded-2xl border border-emerald-300/20 bg-gradient-to-br from-emerald-900/70 to-green-950/80 p-4 dark:border-emerald-500/20 dark:from-emerald-950/60 dark:to-slate-900/80">
          <div className="relative flex items-start gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/15 text-emerald-300">
              <Leaf className="size-5" />
            </span>
            <div>
              <p className="text-xs font-bold text-white">Greener Tomorrow</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-100/75">
                Every responsible pickup powers circular recycling.
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/"
          onClick={onNavigate}
          className="mt-3 flex items-center gap-3 border-t border-white/10 px-3 pt-3.5 text-sm font-medium text-emerald-100/80 transition-colors hover:text-white"
        >
          <Home className="size-4.5" />
          Back to Home
        </Link>
      </div>
    </aside>
  );
}

