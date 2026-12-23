"use client";

import type { DashboardRole } from "@/types/dashboard";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  Menu,
  Moon,
  Sun,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ROUTES } from "@/constants/routes";


interface DashboardHeaderProps {
  onMenuClick: () => void;
  role: DashboardRole;
}

export default function DashboardHeader({
  onMenuClick,
  role,
}: DashboardHeaderProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();

  const [mounted, setMounted] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  const roleLabel = role === "operator" ? "Operator" : "Customer";
  const displayName = user?.name || user?.email || roleLabel;
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await signOut();
      router.push(ROUTES.LOGIN);
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/70 bg-white/75 px-4 shadow-[0_4px_24px_rgba(15,80,55,0.035)] backdrop-blur-2xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="border-emerald-100 bg-white/80 text-emerald-900 hover:bg-emerald-50 md:hidden"
          onClick={onMenuClick}
          aria-label="Open sidebar"
        >
          <Menu className="size-5" />
        </Button>
        <div>
          <p className="text-base font-bold tracking-tight text-[#103c2c]">
            {role === "operator" ? "Dashboard" : "Customer Dashboard"}
          </p>
          <p className="hidden text-xs text-slate-500 sm:block">
            {role === "operator"
              ? "Manage your assigned pickups and collections"
              : "Manage your waste collection activities"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-xl text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
        >
          {mounted && theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
        </Button>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          disabled
          title="Notifications are not available yet"
          className="relative rounded-xl text-slate-600"
        >
          <Bell className="size-[19px]" />
        </Button>

        <div className="relative ml-1 border-l border-emerald-100 pl-3 sm:pl-5">
          <button
            type="button"
            onClick={() => setProfileOpen((value) => !value)}
            className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-emerald-50"
            aria-expanded={profileOpen}
            aria-label={`Open ${roleLabel.toLowerCase()} menu`}
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-green-600 text-xs font-extrabold text-white shadow-md shadow-emerald-500/20 ring-2 ring-white">
              {initials}
            </span>
            <span className="hidden max-w-36 text-left sm:block">
              <span className="block truncate text-xs font-bold text-slate-800">{displayName}</span>
              <span className="block text-[10px] font-medium text-slate-500">{roleLabel}</span>
            </span>
            <ChevronDown className="hidden size-4 text-slate-500 sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-emerald-100 bg-white p-2 shadow-xl shadow-emerald-950/10">
              <p className="truncate px-3 py-2 text-xs text-slate-500">{user?.email}</p>
              <Button
                variant="ghost"
                className="w-full justify-start rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut className="size-4" />
                {loggingOut ? "Logging out..." : "Logout"}
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

