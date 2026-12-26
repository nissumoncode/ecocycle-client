"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Package,
  RefreshCw,
  Search,
  Truck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/data-display/pagination";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { collectionService } from "@/features/collections/services/collection.service";
import type { OperatorAssignment } from "@/features/collections/types/collection.types";
import { formatCurrency, formatDate, formatWeight, formatStatus } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

type StatusFilter = "ALL" | string;
type AssignmentSort = "newest" | "oldest" | "date-asc" | "date-desc";

function OperatorRequestsContent() {
  const searchParams = useSearchParams();
  const collectionView = searchParams.get("view") === "collection";

  const [assignments, setAssignments] = useState<OperatorAssignment[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [sort, setSort] = useState<AssignmentSort>("date-asc");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [counts, setCounts] = useState({
    total: 0,
    new: 0,
    scheduled: 0,
    collected: 0,
    completed: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadAssignments = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const result = await collectionService.getMyAssignments({
        search: search.trim() || undefined,
        status: status === "ALL" ? undefined : status,
        sort,
        page,
        limit: 10,
        collectionView,
      });

      setAssignments(result.items);
      setPagination(result.pagination);
      setCounts(result.counts);

      const lastPage = Math.max(1, result.pagination.totalPages);
      if (page > lastPage) {
        setPage(lastPage);
      }
    } catch (err) {
      const message = getApiErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [collectionView, page, search, sort, status]);

  useEffect(() => {
    void Promise.resolve().then(() => loadAssignments());
  }, [loadAssignments]);
  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-600">Operator Workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {collectionView ? "Pickup & Collection" : "My Assigned Requests"}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {collectionView
              ? "Select an assigned request to schedule pickup or record waste collection."
              : "Manage collection requests assigned to you."}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => void loadAssignments(true)}
          disabled={loading || refreshing}
          className="gap-2 self-start"
        >
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: "Total Assigned", value: counts.total, icon: Truck },
          { label: "New Assigned", value: counts.new, icon: Package },
          { label: "Scheduled", value: counts.scheduled, icon: CalendarDays },
          { label: "Collected", value: counts.collected, icon: Package },
          { label: "Completed", value: counts.completed, icon: Truck },
        ].map((stat) => {
          const Icon = stat.icon;

          return (
            <Card key={stat.label} className="border-slate-200 shadow-sm dark:border-slate-800">
              <CardContent className="flex items-center justify-between p-5">
                <div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                  <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                    {loading ? "—" : stat.value}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <Icon className="size-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="border-slate-200 shadow-sm dark:border-slate-800">
        <CardHeader className="space-y-4">
          <div>
            <CardTitle className="text-lg">{collectionView ? "Requests Ready for Pickup & Collection" : "Assigned Collection Requests"}</CardTitle>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Only requests assigned to your operator account are displayed.
            </p>
          </div>

          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search request number, customer or address..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="ALL">All statuses</option>
              <option value="APPROVED">New Assigned</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="COLLECTED">Collected</option>
              <option value="AWAITING_PAYMENT">Awaiting Payment</option>
              <option value="PAID">Paid</option>
              <option value="COMPLETED">Completed</option>
            </select>

            <select
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as AssignmentSort);
                setPage(1);
              }}
              aria-label="Sort assigned requests"
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="date-asc">Pickup date: earliest</option>
              <option value="date-desc">Pickup date: latest</option>
              <option value="newest">Recently assigned</option>
              <option value="oldest">Oldest assigned</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="h-36 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-900 dark:bg-red-950/20">
              <p className="font-medium text-red-700 dark:text-red-400">{error}</p>
              <Button className="mt-4" variant="outline" onClick={() => void loadAssignments()}>
                Try Again
              </Button>
            </div>
          ) : assignments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 px-5 py-12 text-center dark:border-slate-700">
              <Truck className="mx-auto size-10 text-slate-400" />
              <h3 className="mt-3 font-semibold text-slate-800 dark:text-slate-200">
                {collectionView ? "No pickup or collection tasks available" : "No assigned requests found"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {search || status !== "ALL" || collectionView
                  ? "Try changing your search or status filter."
                  : collectionView
                    ? "Requests with APPROVED or SCHEDULED status will appear here."
                    : "Requests assigned to you by Admin will appear here."}
              </p>
            </div>
          ) : (
            assignments.map((item) => (
              <div
                key={item._id}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-emerald-300 hover:shadow-sm dark:border-slate-800 dark:hover:border-emerald-800 sm:p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {item.requestNumber}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                        {formatStatus(item.status)}
                      </span>
                    </div>

                    <div className="grid gap-3 text-sm sm:grid-cols-2">
                      <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                        <UserRound className="mt-0.5 size-4 shrink-0 text-slate-400" />
                        <span>{item.customerName}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-slate-400" />
                        <span>{formatDate(item.preferredDate)}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300 sm:col-span-2">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
                        <span>{item.pickupAddress}, {item.areaName}, {item.city}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {item.categories.map((category) => (
                        <span
                          key={category.categoryId}
                          className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {category.categoryName} · {formatWeight(category.estimatedWeight)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 lg:min-w-40 lg:flex-col lg:items-end lg:border-0 lg:pt-0">
                    <div className="text-left lg:text-right">
                      <p className="text-xs text-slate-500">Estimated Fee</p>
                      <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                        {formatCurrency(item.estimatedTotalFee)}
                      </p>
                    </div>

                    <Button asChild className="gap-2 bg-emerald-600 hover:bg-emerald-700">
                      <Link href={`/operator/requests/${encodeURIComponent(item._id)}`}>
                        Manage Request
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}

          {!loading && !error && pagination.total > 0 && (
            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <Pagination
                pagination={pagination}
                onPageChange={setPage}
                disabled={loading || refreshing}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function OperatorRequestsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-10 w-64 animate-pulse rounded-xl bg-muted" />
          <div className="h-64 animate-pulse rounded-2xl bg-muted" />
        </div>
      }
    >
      <OperatorRequestsContent />
    </Suspense>
  );
}

