"use client";

import type { DashboardRole } from "@/types/dashboard";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Bell,
  Menu,
  Moon,
  Sun,
  LogOut,
  ChevronDown,
  UserRound,
  CheckCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/services/api/api-error";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getProfileRoute, ROUTES } from "@/constants/routes";
import { notificationService } from "@/features/notifications/services/notification.service";
import type { NotificationItem } from "@/features/notifications/types/notification.types";
import { formatDateTime } from "@/lib/formatters";

const subscribeToNothing = () => () => {};
const getClientMountedSnapshot = () => true;
const getServerMountedSnapshot = () => false;
interface DashboardHeaderProps {
  onMenuClick: () => void;
  role: DashboardRole;
}

const headerMeta: Record<DashboardRole, { title: string; subtitle: string; label: string }> = {
  admin: {
    title: "Admin Console",
    subtitle: "Manage categories, operators, areas, requests & analytics",
    label: "Admin",
  },
  operator: {
    title: "Operator Dashboard",
    subtitle: "Manage assigned pickups, collections & recycling",
    label: "Operator",
  },
  customer: {
    title: "Customer Dashboard",
    subtitle: "Manage your waste collection requests & payments",
    label: "Customer",
  },
};

export default function DashboardHeader({
  onMenuClick,
  role,
}: DashboardHeaderProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();

  const mounted = useSyncExternalStore(subscribeToNothing, getClientMountedSnapshot, getServerMountedSnapshot);
  const [loggingOut, setLoggingOut] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loadingNotif, setLoadingNotif] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);



  const loadNotifications = useCallback(async (showError = false) => {
    if (!user) return;
    try {
      const data = await notificationService.getMyNotifications();
      setNotifications(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch (error) {
      if (showError) {
        toast.error(
          getApiErrorMessage(error, "Unable to load notifications.")
        );
      }
    } finally {
      setLoadingNotif(false);
    }
  }, [user]);

  useEffect(() => {
    void Promise.resolve().then(() => loadNotifications());
    const timer = window.setInterval(() => {
      void loadNotifications();
    }, 60000);
    return () => window.clearInterval(timer);
  }, [loadNotifications]);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const meta = headerMeta[role];
  const displayName = user?.name || user?.email || meta.label;
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleMarkRead = async (item: NotificationItem) => {
    if (!item.isRead) {
      try {
        await notificationService.markAsRead(item._id);
        setNotifications((prev) =>
          prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch (error) {
        toast.error(
          getApiErrorMessage(error, "Unable to mark notification as read.")
        );
      }
    }
    setNotifOpen(false);
    if (item.link) {
      router.push(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Unable to mark notifications as read.")
      );
    }
  };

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
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-border bg-card/85 px-4 shadow-xs backdrop-blur-xl sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="md:hidden"
          onClick={onMenuClick}
          aria-label="Open sidebar"
        >
          <Menu className="size-5" />
        </Button>
        <div>
          <p className="text-base font-bold tracking-tight text-heading">
            {meta.title}
          </p>
          <p className="hidden text-xs text-muted-foreground sm:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      <div ref={menuRef} className="flex items-center gap-2 sm:gap-3">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-xl text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          {mounted && theme === "dark" ? (
            <Sun className="size-[18px]" />
          ) : (
            <Moon className="size-[18px]" />
          )}
        </Button>

        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Notifications"
            onClick={() => {
              setProfileOpen(false);
              if (!notifOpen) {
                setLoadingNotif(true);
                void loadNotifications(true);
              }
              setNotifOpen((v) => !v);
            }}
            className="relative rounded-xl text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <Bell className="size-[19px]" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-primary-foreground">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-3 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="text-sm font-semibold text-heading">
                  Notifications
                </p>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleMarkAllRead()}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <CheckCheck className="size-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-border">
                {loadingNotif && notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-muted-foreground">
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="px-4 py-8 text-center text-xs text-muted-foreground">
                    You are all caught up. No notifications yet.
                  </p>
                ) : (
                  notifications.slice(0, 12).map((item) => (
                    <button
                      key={item._id}
                      type="button"
                      onClick={() => void handleMarkRead(item)}
                      className={`block w-full px-4 py-3 text-left transition-colors hover:bg-muted/60 ${
                        !item.isRead ? "bg-primary/5" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-heading">
                          {item.title}
                        </p>
                        {!item.isRead && (
                          <span className="mt-1 size-2 shrink-0 rounded-full bg-primary" />
                        )}
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {item.message}
                      </p>
                      <p className="mt-1.5 text-[10px] text-muted-foreground/80">
                        {formatDateTime(item.createdAt)}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative ml-1 border-l border-border pl-3 sm:pl-4">
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setProfileOpen((value) => !value);
            }}
            className="flex items-center gap-2 rounded-xl p-1.5 transition-colors hover:bg-muted"
            aria-expanded={profileOpen}
            aria-label={`Open ${meta.label.toLowerCase()} menu`}
          >
            <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-xs font-extrabold text-white shadow-sm">
              {initials}
            </span>
            <span className="hidden max-w-36 text-left sm:block">
              <span className="block truncate text-xs font-bold text-heading">
                {displayName}
              </span>
              <span className="block text-[10px] font-medium text-muted-foreground">
                {meta.label}
              </span>
            </span>
            <ChevronDown className="hidden size-4 text-muted-foreground sm:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-border bg-popover p-2 text-popover-foreground shadow-xl">
              <p className="truncate px-3 py-2 text-xs text-muted-foreground">
                {user?.email}
              </p>
              {getProfileRoute(role) && (
<Link
                href={getProfileRoute(role)!}
                onClick={() => setProfileOpen(false)}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <UserRound className="size-4" />
                My Profile
              </Link>
)}
              <Button
                variant="ghost"
                className="mt-1 w-full justify-start rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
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

