"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  Plus,
  Recycle,
  Scale,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { EmptyState } from "@/components/data-display/empty-state";
import { dashboardService } from "../services/dashboard.service";
import type { CustomerDashboardData } from "../types/dashboard.types";
import {
  formatCurrency,
  formatDate,
  formatWeight,
} from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function DashboardOverview() {
  const [data, setData] = useState<CustomerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await dashboardService.getCustomerDashboard();
        if (active) setData(result);
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, "Unable to load dashboard summary.")
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats;

  const kpis = [
    {
      label: "Total Requests",
      value: stats?.totalRequests ?? 0,
      icon: ClipboardList,
    },
    {
      label: "Pending Requests",
      value: stats?.pendingRequests ?? 0,
      icon: Clock,
    },
    {
      label: "Scheduled Pickups",
      value: stats?.scheduledPickups ?? 0,
      icon: CalendarClock,
    },
    {
      label: "Completed Collections",
      value: stats?.completedCollections ?? 0,
      icon: CheckCircle2,
    },
    {
      label: "Total Waste Collected",
      value: formatWeight(stats?.totalWasteCollected ?? 0),
      icon: Scale,
    },
    {
      label: "Total Amount Paid",
      value: formatCurrency(stats?.totalAmountPaid ?? 0),
      icon: CreditCard,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer Portal"
        title="Dashboard Overview"
        description="Track your waste collection requests, scheduled pickups, and verified USD payments."
        actions={
          <Button asChild className="rounded-xl">
            <Link href="/dashboard/request-pickup">
              <Plus className="size-4" />
              Request Waste Pickup
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="rounded-2xl border-border shadow-xs lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Requests</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/requests">
                View All
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              [1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))
            ) : !data?.recentRequests?.length ? (
              <EmptyState
                icon={Recycle}
                title="No requests yet"
                description="Submit your first waste collection request to start tracking pickups."
                action={
                  <Button asChild size="sm">
                    <Link href="/dashboard/request-pickup">Request Pickup</Link>
                  </Button>
                }
              />
            ) : (
              data.recentRequests.map((req) => (
                <Link
                  key={req._id}
                  href={`/dashboard/requests/${encodeURIComponent(req._id)}`}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 transition-colors hover:border-primary/40 hover:bg-muted/30 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-heading">
                        {req.requestNumber}
                      </span>
                      <StatusBadge status={req.status} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {req.areaName}, {req.city} · {formatDate(req.preferredDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-[11px] text-muted-foreground">
                        {req.finalFee != null ? "Final Fee" : "Estimated"}
                      </p>
                      <p className="text-sm font-bold text-heading">
                        {formatCurrency(req.finalFee ?? req.estimatedTotalFee)}
                      </p>
                    </div>
                    <ArrowRight className="size-4 text-muted-foreground" />
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border shadow-xs">
          <CardHeader>
            <CardTitle className="text-base">Status Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {loading ? (
              [1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-10 w-full rounded-xl" />
              ))
            ) : !data?.statusOverview?.length ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                Status breakdown will appear once you create requests.
              </p>
            ) : (
              data.statusOverview.map((entry) => (
                <div
                  key={entry.status}
                  className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-3.5 py-2.5"
                >
                  <StatusBadge status={entry.status} />
                  <span className="text-sm font-bold text-heading">
                    {entry.count}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
