"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  DollarSign,
  Leaf,
  Recycle,
  RefreshCw,
  Scale,
  Users,
  UserCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { dashboardService } from "@/features/dashboard/services/dashboard.service";
import type { AdminDashboardData } from "@/features/dashboard/types/dashboard.types";
import {
  formatCurrency,
  formatDate,
  formatStatus,
  formatWeight,
} from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

const PIE_COLORS = [
  "#2563eb",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
  "#e11d48",
  "#16a34a",
  "#f97316",
  "#64748b",
  "#0d9488",
];

const STATUS_COLORS: Record<string, string> = {
  REQUESTED: "#3b82f6",
  APPROVED: "#06b6d4",
  REJECTED: "#ef4444",
  SCHEDULED: "#8b5cf6",
  COLLECTED: "#f97316",
  AWAITING_PAYMENT: "#f59e0b",
  PAID: "#14b8a6",
  COMPLETED: "#16a34a",
  CANCELLED: "#64748b",
};

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      setLoading(true);
      const result = await dashboardService.getAdminDashboard();
      setData(result);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load admin analytics."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, []);

  const stats = data?.stats;

  const kpis = [
    { label: "Total Customers", value: stats?.totalCustomers ?? 0, icon: Users },
    { label: "Total Operators", value: stats?.totalOperators ?? 0, icon: UserCheck },
    { label: "Total Requests", value: stats?.totalRequests ?? 0, icon: ClipboardList },
    { label: "Pending Requests", value: stats?.pendingRequests ?? 0, icon: Clock },
    { label: "Scheduled Pickups", value: stats?.scheduledPickups ?? 0, icon: CalendarClock },
    { label: "Completed", value: stats?.completedRequests ?? 0, icon: CheckCircle2 },
    {
      label: "Total Waste Collected",
      value: formatWeight(stats?.totalWasteCollected ?? 0),
      icon: Scale,
    },
    {
      label: "Total Recycled Waste",
      value: formatWeight(stats?.totalRecycledWaste ?? 0),
      icon: Recycle,
    },
    {
      label: "Total Revenue (USD)",
      value: formatCurrency(stats?.totalRevenue ?? 0),
      icon: DollarSign,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Platform Overview & Analytics"
        description="Live MongoDB aggregations across customers, operators, waste collection, recycling, and USD revenue."
        actions={
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="rounded-2xl border-border shadow-xs">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">
                    {item.label}
                  </p>
                  <div className="mt-2 text-2xl font-bold text-heading">
                    {loading ? <Skeleton className="h-8 w-24" /> : item.value}
                  </div>
                </div>
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base">
              Monthly Collection Requests
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {loading ? (
              <Skeleton className="size-full rounded-xl" />
            ) : !data?.monthlyCollections?.length ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No collection data yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlyCollections}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="requests"
                    name="Requests"
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="collectedWeight"
                    name="Weight (kg)"
                    fill="#14b8a6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base">Monthly Revenue (USD)</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {loading ? (
              <Skeleton className="size-full rounded-xl" />
            ) : !data?.monthlyRevenue?.length ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No verified revenue data yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    name="Revenue (USD)"
                    stroke="#8b5cf6"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base">
              Waste Category Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {loading ? (
              <Skeleton className="size-full rounded-xl" />
            ) : !data?.categoryDistribution?.length ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No category data yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.categoryDistribution}
                    dataKey="collectedWeight"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    label
                  >
                    {data.categoryDistribution.map((_, idx) => (
                      <Cell
                        key={idx}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base">
              Recycled vs Non-Recycled Waste
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {loading ? (
              <Skeleton className="size-full rounded-xl" />
            ) : (stats?.totalRecycledWaste ?? 0) +
                (stats?.totalNonRecycledWaste ?? 0) ===
              0 ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No recycling records processed yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data?.recycledVsNonRecycled ?? []}
                    dataKey="weight"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={80}
                    label
                  >
                    <Cell fill="#16a34a" />
                    <Cell fill="#f59e0b" />
                  </Pie>
                  <Tooltip formatter={(v) => formatWeight(Number(v))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base">
              Request Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {loading ? (
              <Skeleton className="size-full rounded-xl" />
            ) : !data?.statusDistribution?.length ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No requests yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.statusDistribution.map((entry) => ({
                    ...entry,
                    label: formatStatus(entry.status),
                  }))}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis type="number" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={105}
                    fontSize={11}
                  />
                  <Tooltip />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {data.statusDistribution.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] ?? "#64748b"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Challenge 3 Extra Tables: Area Stats & Recycling Center Performance */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base">
              Area-wise Collection Statistics
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!data?.areaStats?.length ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No area data available yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                      <th className="py-2 pr-3">Area</th>
                      <th className="py-2 pr-3">City</th>
                      <th className="py-2 pr-3 text-right">Requests</th>
                      <th className="py-2 text-right">Collected</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.areaStats.map((area) => (
                      <tr key={`${area.city}-${area.areaName}`}>
                        <td className="py-2.5 pr-3 font-medium text-heading">
                          {area.areaName}
                        </td>
                        <td className="py-2.5 pr-3 text-muted-foreground">
                          {area.city}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-semibold">
                          {area.requests}
                        </td>
                        <td className="py-2.5 text-right text-muted-foreground">
                          {formatWeight(area.collectedWeight)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Leaf className="size-4 text-primary" />
              Recycling Center Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!data?.recyclingCenterPerformance?.length ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No recycling center performance data yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                      <th className="py-2 pr-3">Center</th>
                      <th className="py-2 pr-3 text-right">Batches</th>
                      <th className="py-2 pr-3 text-right">Recycled</th>
                      <th className="py-2 text-right">Non-Recycled</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.recyclingCenterPerformance.map((center) => (
                      <tr key={center.centerId}>
                        <td className="py-2.5 pr-3 font-medium text-heading">
                          {center.centerName}
                        </td>
                        <td className="py-2.5 pr-3 text-right">
                          {center.records}
                        </td>
                        <td className="py-2.5 pr-3 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                          {formatWeight(center.recyclableWeight)}
                        </td>
                        <td className="py-2.5 text-right text-muted-foreground">
                          {formatWeight(center.nonRecyclableWeight)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Requests */}
      <Card className="rounded-2xl border-border shadow-xs">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Recent Collection Requests</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/requests">
              Manage All
              <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {!data?.recentRequests?.length ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              No collection requests found.
            </p>
          ) : (
            data.recentRequests.map((req) => (
              <Link
                key={req._id}
                href={`/admin/requests/${encodeURIComponent(req._id)}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/30"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-heading">
                      {req.requestNumber}
                    </span>
                    <StatusBadge status={req.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {req.customerName} · {req.areaName}, {req.city} ·{" "}
                    {formatDate(req.createdAt)}
                  </p>
                </div>
                <span className="text-sm font-bold text-heading">
                  {formatCurrency(req.finalFee ?? req.estimatedTotalFee)}
                </span>
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
