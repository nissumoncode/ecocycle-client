"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ClipboardList,
  Leaf,
  Plus,
  Recycle,
  Sparkles,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import DashboardStats from "@/features/dashboard/components/dashboard-stats";
import { useAuth } from "@/features/auth/hooks/use-auth";

export default function DashboardOverview() {
  const { user } = useAuth();
  const firstName = user?.name?.trim().split(" ")[0] || "there";

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-green-700 to-teal-800 px-6 py-8 text-white shadow-xl shadow-emerald-900/10 sm:px-8 sm:py-10">
        <div className="absolute -right-16 -top-24 size-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-28 right-36 size-64 rounded-full bg-emerald-400/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-emerald-50 backdrop-blur-sm">
              <Sparkles className="size-3.5" />
              Your sustainable journey starts here
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Welcome back, {firstName}!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/85 sm:text-base">
              Manage your waste collection requests, track pickups, and
              contribute to a cleaner, greener community.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="h-11 rounded-xl bg-white px-5 font-semibold text-emerald-800 shadow-lg hover:bg-emerald-50"
              >
                <Link href="/dashboard/request-pickup">
                  <Plus className="size-4" />
                  Request a Pickup
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 rounded-xl border-white/25 bg-white/10 px-5 text-white hover:bg-white/20 hover:text-white"
              >
                <Link href="/dashboard/requests">
                  <ClipboardList className="size-4" />
                  View My Requests
                </Link>
              </Button>
            </div>
          </div>

          <div className="hidden shrink-0 items-center justify-center lg:flex">
            <div className="flex size-36 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-inner backdrop-blur-sm">
              <div className="flex size-24 items-center justify-center rounded-full bg-white/10">
                <Recycle className="size-14 text-white" strokeWidth={1.4} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <DashboardStats />

      {/* Status and quick actions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <Card className="gap-5 rounded-2xl py-5 xl:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between px-5 sm:px-6">
            <div>
              <CardTitle className="text-base">Request Status Overview</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Track the progress of your collection requests.
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Truck className="size-5" />
            </span>
          </CardHeader>

          <CardContent className="px-5 sm:px-6">
            <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-5 py-7 text-center">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ClipboardList className="size-6" />
              </span>
              <p className="mt-3 text-sm font-semibold text-heading">
                Your request activity will appear here
              </p>
              <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                Once your collection records are connected, you will see
                their current statuses and progress here.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="gap-5 rounded-2xl py-5 xl:col-span-2">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle className="text-base">Quick Actions</CardTitle>
            <p className="text-xs text-muted-foreground">
              Frequently used customer services.
            </p>
          </CardHeader>

          <CardContent className="space-y-2 px-5 sm:px-6">
            <Link
              href="/dashboard/request-pickup"
              className="group flex items-center gap-3 rounded-xl border border-border p-3 transition-all hover:border-primary/30 hover:bg-primary/5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Plus className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-heading">
                  New Collection Request
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  Schedule a waste pickup
                </span>
              </span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>

            <Link
              href="/dashboard/requests"
              className="group flex items-center gap-3 rounded-xl border border-border p-3 transition-all hover:border-primary/30 hover:bg-primary/5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                <ClipboardList className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-heading">
                  Track My Requests
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  View collection progress
                </span>
              </span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>

            <Link
              href="/dashboard/payments"
              className="group flex items-center gap-3 rounded-xl border border-border p-3 transition-all hover:border-primary/30 hover:bg-primary/5"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <CalendarDays className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-heading">
                  Payment History
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  Review your transactions
                </span>
              </span>
              <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Recent requests */}
      <Card className="gap-5 rounded-2xl py-5">
        <CardHeader className="flex flex-row items-center justify-between px-5 sm:px-6">
          <div>
            <CardTitle className="text-base">Recent Collection Requests</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Your latest waste collection activity.
            </p>
          </div>

          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard/requests">
              View All
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </CardHeader>

        <CardContent className="px-5 sm:px-6">
          <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-5 py-7 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Leaf className="size-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-heading">
              Collection history will appear here
            </p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
              Your recent requests will be displayed here after the
              customer request API is connected.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
