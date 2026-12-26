"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Package,
  RefreshCw,
  Recycle,
  Truck,
  Weight,
  ClipboardList,
  Sparkles,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { collectionService } from "@/features/collections/services/collection.service";
import type { OperatorAssignment } from "@/features/collections/types/collection.types";
import { formatDate, formatWeight } from "@/lib/formatters";

const collectedStatuses = new Set([
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
]);

const chartColors = ["#10B981", "#0EA5E9", "#8B5CF6", "#F59E0B", "#F43F5E", "#14B8A6"];

function getCollectedWeight(request: OperatorAssignment): number {
  if (!collectedStatuses.has(request.status)) return 0;
  const categoryWeight = request.categories.reduce(
    (total, category) => total + (category.actualWeight ?? 0),
    0
  );
  return categoryWeight > 0 ? categoryWeight : request.actualWeight ?? 0;
}

function getStatusClass(status: string): string {
  const classes: Record<string, string> = {
    REQUESTED: "border-amber-200 bg-amber-50 text-amber-700",
    APPROVED: "border-blue-200 bg-blue-50 text-blue-700",
    SCHEDULED: "border-violet-200 bg-violet-50 text-violet-700",
    COLLECTED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    AWAITING_PAYMENT: "border-orange-200 bg-orange-50 text-orange-700",
    PAID: "border-green-200 bg-green-50 text-green-700",
    COMPLETED: "border-teal-200 bg-teal-50 text-teal-700",
    REJECTED: "border-red-200 bg-red-50 text-red-700",
    CANCELLED: "border-slate-200 bg-slate-100 text-slate-600",
  };
  return classes[status] ?? "border-slate-200 bg-slate-50 text-slate-600";
}

function getDayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

const statStyles = [
  { icon: Truck, color: "from-emerald-400 to-green-600", glow: "bg-emerald-400/15", line: "#10B981" },
  { icon: Package, color: "from-blue-400 to-blue-600", glow: "bg-blue-400/15", line: "#3B82F6" },
  { icon: CalendarDays, color: "from-violet-400 to-purple-600", glow: "bg-violet-400/15", line: "#A78BFA" },
  { icon: Recycle, color: "from-amber-400 to-orange-500", glow: "bg-orange-400/15", line: "#F59E0B" },
  { icon: CheckCircle2, color: "from-teal-400 to-emerald-600", glow: "bg-teal-400/15", line: "#14B8A6" },
];

export default function OperatorDashboardPage() {
  const [assignments, setAssignments] = useState<OperatorAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadAssignments = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError("");
      const data = await collectionService.getMyAssignments();
      setAssignments(data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your assigned collection requests.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const fetchAssignments = async () => {
      try {
        const data = await collectionService.getMyAssignments();
        if (!cancelled) {
          setAssignments(data.items);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Unable to load your assigned collection requests.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void fetchAssignments();
    return () => { cancelled = true; };
  }, []);

  const stats = useMemo(() => ({
    total: assignments.length,
    newAssigned: assignments.filter((item) => item.status === "APPROVED").length,
    scheduled: assignments.filter((item) => item.status === "SCHEDULED").length,
    collected: assignments.filter((item) => collectedStatuses.has(item.status)).length,
    completed: assignments.filter((item) => item.status === "COMPLETED").length,
  }), [assignments]);

  const totalCollectedWeight = useMemo(
    () => assignments.reduce((total, item) => total + getCollectedWeight(item), 0),
    [assignments]
  );

  const collectionChartData = useMemo(() => {
    const today = new Date();
    const days: { date: Date; label: string; weight: number }[] = [];
    for (let index = 6; index >= 0; index--) {
      const date = new Date(today);
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - index);
      days.push({
        date,
        label: new Intl.DateTimeFormat("en", { weekday: "short" }).format(date),
        weight: 0,
      });
    }
    const dayIndexes = new Map(days.map((day, index) => [getDayKey(day.date), index]));
    assignments.forEach((request) => {
      if (!collectedStatuses.has(request.status) || !request.collectionDate) return;
      const collectionDate = new Date(request.collectionDate);
      if (Number.isNaN(collectionDate.getTime())) return;
      const index = dayIndexes.get(getDayKey(collectionDate));
      if (index !== undefined) days[index].weight += getCollectedWeight(request);
    });
    return days.map(({ label, weight }) => ({ day: label, weight: Number(weight.toFixed(2)) }));
  }, [assignments]);

  const categoryChartData = useMemo(() => {
    const totals = new Map<string, number>();
    assignments.forEach((request) => {
      if (!collectedStatuses.has(request.status)) return;
      request.categories.forEach((category) => {
        const weight = category.actualWeight ?? 0;
        if (weight <= 0) return;
        const name = category.categoryName || "Other";
        totals.set(name, (totals.get(name) ?? 0) + weight);
      });
    });
    return Array.from(totals.entries())
      .map(([name, weight]) => ({ name, weight: Number(weight.toFixed(2)) }))
      .sort((a, b) => b.weight - a.weight);
  }, [assignments]);

  const recentAssignments = useMemo(
    () => [...assignments]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5),
    [assignments]
  );

  const hasCollectionData = collectionChartData.some((item) => item.weight > 0);
  const categoryTotal = categoryChartData.reduce((sum, item) => sum + item.weight, 0);

  const statCards = [
    { title: "Total Assigned Requests", value: stats.total, note: "All assigned requests" },
    { title: "New Assigned Requests", value: stats.newAssigned, note: "Awaiting your schedule" },
    { title: "Scheduled Pickups", value: stats.scheduled, note: "Pickup appointments" },
    { title: "Collected Requests", value: stats.collected, note: "Collection recorded" },
    { title: "Completed Requests", value: stats.completed, note: "Successfully completed" },
  ];

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-48 animate-pulse rounded-3xl bg-muted" />
        <div>
          <div className="mb-4 h-5 w-36 animate-pulse rounded bg-muted" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        </div>
        <div className="grid gap-5 xl:grid-cols-5">
          <div className="h-72 animate-pulse rounded-2xl bg-muted xl:col-span-3" />
          <div className="h-72 animate-pulse rounded-2xl bg-muted xl:col-span-2" />
        </div>
      </div>
    );
  }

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
              EcoCycle Operator Portal
            </div>

            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
              Welcome to your Dashboard!
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/85 sm:text-base">
              Manage your assigned collection requests, schedule pickups,
              record collected waste, and support a cleaner community.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="h-11 rounded-xl bg-white px-5 font-semibold text-emerald-800 shadow-lg hover:bg-emerald-50"
              >
                <Link href="/operator/requests">
                  <ClipboardList className="size-4" />
                  My Assigned Requests
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 rounded-xl border-white/25 bg-white/10 px-5 text-white hover:bg-white/20 hover:text-white"
              >
                <Link href="/operator/recycling">
                  <Recycle className="size-4" />
                  Recycling
                </Link>
              </Button>
            </div>
          </div>

          <div className="hidden shrink-0 items-center justify-center lg:flex">
            <div className="flex size-36 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-inner backdrop-blur-sm">
              <div className="flex size-24 items-center justify-center rounded-full bg-white/10">
                <Truck className="size-14 text-white" strokeWidth={1.4} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operator statistics */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-heading">
            Your Activity
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            An overview of your assigned collection activities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {statCards.map((item, index) => {
            const Icon = statStyles[index].icon;

            return (
              <Card key={item.title} className="gap-4 rounded-2xl py-5">
                <CardContent className="px-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {item.note}
                    </span>
                  </div>
                  <p className="mt-4 text-sm font-medium text-muted-foreground">
                    {item.title}
                  </p>
                  <p className="mt-1 text-3xl font-bold tracking-tight text-heading">
                    {item.value.toLocaleString("en-BD")}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Collection analytics and quick actions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <Card className="gap-5 rounded-2xl py-5 xl:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between px-5 sm:px-6">
            <div>
              <CardTitle className="text-base">Collection Statistics</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Actual collected waste over the last 7 days.
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Activity className="size-5" />
            </span>
          </CardHeader>

          <CardContent className="px-5 sm:px-6">
            <div className="mb-3 flex justify-end">
              <Badge variant="outline" className="rounded-full">
                Last 7 Days
              </Badge>
            </div>

            <div className="h-[245px] w-full">
              {hasCollectionData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={collectionChartData} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="operatorCollectionGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10B981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.025} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#dcebe3" />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} />
                    <Tooltip
                      formatter={(value) => [`${Number(value).toLocaleString("en-BD")} kg`, "Collected"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="weight"
                      stroke="#0ca66b"
                      strokeWidth={3}
                      fill="url(#operatorCollectionGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-5 text-center">
                  <Activity className="size-9 text-primary/50" />
                  <p className="mt-3 text-sm font-semibold text-heading">
                    No collection statistics yet
                  </p>
                  <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                    Recorded collection weights will appear here after you complete a pickup.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="gap-5 rounded-2xl py-5 xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between px-5 sm:px-6">
            <div>
              <CardTitle className="text-base">Waste Category Distribution</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                By actual collected weight.
              </p>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Recycle className="size-5" />
            </span>
          </CardHeader>

          <CardContent className="px-5 sm:px-6">
            {categoryChartData.length > 0 ? (
              <div className="grid items-center gap-2 sm:grid-cols-[1fr_0.9fr]">
                <div className="relative h-[210px] min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        dataKey="weight"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={82}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {categoryChartData.map((item, index) => (
                          <Cell key={item.name} fill={chartColors[index % chartColors.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${Number(value).toLocaleString("en-BD")} kg`, "Weight"]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-bold text-heading">
                      {formatWeight(totalCollectedWeight)}
                    </span>
                    <span className="text-[10px] text-muted-foreground">Total</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {categoryChartData.map((item, index) => (
                    <div key={item.name} className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: chartColors[index % chartColors.length] }}
                        />
                        <span className="truncate text-xs font-medium text-muted-foreground">
                          {item.name}
                        </span>
                      </div>
                      <span className="shrink-0 text-xs font-semibold text-heading">
                        {categoryTotal > 0
                          ? `${Math.round((item.weight / categoryTotal) * 100)}%`
                          : formatWeight(item.weight)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-5 text-center">
                <Recycle className="size-9 text-primary/50" />
                <p className="mt-3 text-sm font-semibold text-heading">
                  No category data yet
                </p>
                <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                  Category distribution will appear after actual collection weights are recorded.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Collected waste and recent assignments */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <Card className="gap-5 overflow-hidden rounded-2xl border-0 bg-gradient-to-br from-emerald-700 via-green-700 to-teal-800 py-6 text-white xl:col-span-2">
          <CardContent className="px-5 sm:px-6">
            <span className="flex size-12 items-center justify-center rounded-xl bg-white/15 text-white">
              <Weight className="size-6" />
            </span>
            <p className="mt-5 text-sm font-medium text-emerald-50">
              Total Collected Waste
            </p>
            <p className="mt-2 text-4xl font-bold tracking-tight">
              {formatWeight(totalCollectedWeight)}
            </p>
            <p className="mt-3 text-xs leading-6 text-emerald-50/80">
              Total actual waste weight recorded across your collected assignments.
            </p>
          </CardContent>
        </Card>

        <Card className="gap-5 rounded-2xl py-5 xl:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between gap-3 px-5 sm:px-6">
            <div>
              <CardTitle className="text-base">Recent Assigned Requests</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Your latest assigned collection requests.
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/operator/requests">
                View All
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>

          <CardContent className="px-5 sm:px-6">
            {recentAssignments.length > 0 ? (
              <>
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full min-w-[560px] text-left text-xs">
                    <thead>
                      <tr className="border-y bg-muted/40 text-muted-foreground">
                        <th className="px-2 py-3 font-medium">Request #</th>
                        <th className="px-2 py-3 font-medium">Customer</th>
                        <th className="px-2 py-3 font-medium">Date</th>
                        <th className="px-2 py-3 font-medium">Status</th>
                        <th className="px-2 py-3 text-right font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentAssignments.map((request) => (
                        <tr key={request._id} className="border-b last:border-0">
                          <td className="whitespace-nowrap px-2 py-3 font-semibold text-heading">
                            {request.requestNumber}
                          </td>
                          <td className="px-2 py-3 text-foreground">
                            {request.customerName}
                            <span className="mt-0.5 block max-w-[150px] truncate text-[10px] text-muted-foreground">
                              {request.areaName}, {request.city}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-2 py-3 text-muted-foreground">
                            {formatDate(request.preferredDate)}
                          </td>
                          <td className="px-2 py-3">
                            <Badge variant="outline" className={`whitespace-nowrap text-[9px] ${getStatusClass(request.status)}`}>
                              {request.status.replaceAll("_", " ")}
                            </Badge>
                          </td>
                          <td className="px-2 py-3 text-right">
                            <Button asChild size="sm" variant="outline" className="h-7">
                              <Link href={`/operator/requests/${request._id}`}>
                                View <ArrowRight className="size-3" />
                              </Link>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-3 md:hidden">
                  {recentAssignments.map((request) => (
                    <div key={request._id} className="rounded-xl border border-border p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-heading">
                          {request.requestNumber}
                        </span>
                        <Badge variant="outline" className={`text-[9px] ${getStatusClass(request.status)}`}>
                          {request.status.replaceAll("_", " ")}
                        </Badge>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-heading">
                        {request.customerName}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {request.areaName}, {request.city}
                      </p>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(request.preferredDate)}
                        </span>
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/operator/requests/${request._id}`}>
                            View Request <ArrowRight className="size-3" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-5 py-7 text-center">
                <Package className="size-8 text-primary/60" />
                <p className="mt-3 text-sm font-semibold text-heading">
                  No assigned requests yet
                </p>
                <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
                  Requests assigned by an Admin will appear here.
                </p>
                <Button asChild size="sm" variant="outline" className="mt-3">
                  <Link href="/operator/requests">Open My Requests</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Operator quick actions */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <Card className="gap-5 rounded-2xl py-5 xl:col-span-3">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle className="text-base">Quick Actions</CardTitle>
            <p className="text-xs text-muted-foreground">
              Frequently used operator tools.
            </p>
          </CardHeader>

          <CardContent className="space-y-2 px-5 sm:px-6">
            {[
              {
                title: "My Assigned Requests",
                description: "Review your assigned work",
                href: "/operator/requests",
                icon: ClipboardList,
                iconClass: "bg-primary/10 text-primary",
              },
              {
                title: "Pickup & Collection",
                description: "Schedule and record collections",
                href: "/operator/requests?view=collection",
                icon: Truck,
                iconClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
              },
              {
                title: "Recycling",
                description: "Manage recycling records",
                href: "/operator/recycling",
                icon: Recycle,
                iconClass: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
              },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-border p-3 transition-all hover:border-primary/30 hover:bg-primary/5"
                >
                  <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${item.iconClass}`}>
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-heading">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card className="gap-4 rounded-2xl py-5 xl:col-span-2">
          <CardHeader className="px-5 sm:px-6">
            <CardTitle className="text-base">Dashboard Updates</CardTitle>
            <p className="text-xs text-muted-foreground">
              Keep your operator activity up to date.
            </p>
          </CardHeader>
          <CardContent className="px-5 sm:px-6">
            <div className="rounded-xl border border-dashed border-border bg-muted/20 p-4">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <RefreshCw className="size-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-heading">
                Refresh dashboard data
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Load the latest assigned requests and collection activity.
              </p>
              <Button
                size="sm"
                variant="outline"
                className="mt-4"
                onClick={() => void loadAssignments(true)}
                disabled={refreshing}
              >
                <RefreshCw className={`mr-2 size-3.5 ${refreshing ? "animate-spin" : ""}`} />
                {refreshing ? "Refreshing..." : "Refresh Data"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">{error}</p>
          <Button size="sm" variant="outline" onClick={() => void loadAssignments()}>
            Try Again
          </Button>
        </div>
      )}
    </div>
  );
}

