"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  ClipboardList,
  ArrowRight,
  RefreshCw,
  MapPin,
  CalendarDays,
  Package,
  Filter,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { requestService } from "@/features/requests/services/request.service";
import type { CollectionRequest } from "@/features/requests/types/request.types";

import {
  formatCurrency,
  formatDate,
  formatStatus,
} from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api";

const statusOptions = [
  "ALL",
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "SCHEDULED",
  "COLLECTED",
  "AWAITING_PAYMENT",
  "PAID",
  "COMPLETED",
  "CANCELLED",
];

const statusStyles: Record<string, string> = {
  REQUESTED: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  APPROVED: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  REJECTED: "bg-red-500/10 text-red-700 dark:text-red-400",
  SCHEDULED: "bg-violet-500/10 text-violet-700 dark:text-violet-400",
  COLLECTED: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400",
  AWAITING_PAYMENT: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  PAID: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  COMPLETED: "bg-green-500/10 text-green-700 dark:text-green-400",
  CANCELLED: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
};

export default function CustomerRequestsPage() {
  const [requests, setRequests] = useState<CollectionRequest[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await requestService.getMyRequests({
        ...(status !== "ALL" ? { status } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
        sort,
      });

      setRequests(data);
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        "Unable to load your collection requests."
      );

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [status, search, sort]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchRequests());
  }, [fetchRequests]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSearch(searchInput);
  };

  const totalEstimatedFee = requests.reduce(
    (total, request) => total + request.estimatedTotalFee,
    0
  );

  return (
    <div className="space-y-7">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
            <ClipboardList className="size-4 text-primary" />
            Customer Dashboard
            <span>/</span>
            Requests
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
            My Collection Requests
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            View and track the progress of your waste collection requests.
          </p>
        </div>

        <Button asChild className="h-10 rounded-xl">
          <Link href="/dashboard/request-pickup">
            <Package className="size-4" />
            New Request
          </Link>
        </Button>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="flex items-center justify-between px-5 py-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Requests Found
              </p>
              <p className="mt-2 text-3xl font-bold text-heading">
                {loading ? "—" : requests.length}
              </p>
            </div>

            <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ClipboardList className="size-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardContent className="flex items-center justify-between px-5 py-5">
            <div>
              <p className="text-sm text-muted-foreground">
                Estimated Fee Total
              </p>
              <p className="mt-2 text-2xl font-bold text-heading">
                {loading ? "—" : formatCurrency(totalEstimatedFee)}
              </p>
            </div>

            <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <Package className="size-5" />
            </span>
          </CardContent>
        </Card>
      </div>

      <Card className="gap-5 rounded-2xl border-border/80 py-5 shadow-sm">
        <CardHeader className="px-5 sm:px-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <CardTitle className="text-base">
                Request History
              </CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Search and filter your collection records.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => void fetchRequests()}
              disabled={loading}
            >
              <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 px-5 sm:px-6">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 lg:flex-row"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by request number..."
                className="h-10 w-full rounded-xl border border-input bg-background pl-10 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Filter className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="h-10 w-full min-w-44 appearance-none rounded-xl border border-input bg-background pl-9 pr-8 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  aria-label="Filter by status"
                >
                  {statusOptions.map((option) => (
                    <option key={option} value={option}>
                      {option === "ALL" ? "All Statuses" : formatStatus(option)}
                    </option>
                  ))}
                </select>
              </div>

              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as "newest" | "oldest")
                }
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                aria-label="Sort requests"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>

              <Button type="submit" className="h-10 rounded-xl px-5">
                Search
              </Button>
            </div>
          </form>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-xl border border-border bg-muted/40"
                />
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-destructive/30 bg-destructive/5 px-5 py-12 text-center">
              <p className="text-sm font-semibold text-heading">
                Could not load requests
              </p>
              <p className="mt-2 max-w-md text-xs text-muted-foreground">
                {error}
              </p>
              <Button
                className="mt-5"
                variant="outline"
                onClick={() => void fetchRequests()}
              >
                Try Again
              </Button>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-5 py-14 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ClipboardList className="size-7" />
              </span>
              <h3 className="mt-4 text-base font-semibold text-heading">
                No collection requests found
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                {search || status !== "ALL"
                  ? "Try changing your search or filter to find your requests."
                  : "You have not submitted a collection request yet. Create your first request to get started."}
              </p>

              {search || status !== "ALL" ? (
                <Button
                  variant="outline"
                  className="mt-5"
                  onClick={() => {
                    setSearchInput("");
                    setSearch("");
                    setStatus("ALL");
                  }}
                >
                  Clear Filters
                </Button>
              ) : (
                <Button asChild className="mt-5">
                  <Link href="/dashboard/request-pickup">
                    Create Collection Request
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {requests.map((request) => (
                <div
                  key={request._id}
                  className="group rounded-xl border border-border/80 p-4 transition-all hover:border-primary/30 hover:bg-primary/[0.02] sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div className="min-w-0 flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-heading">
                          {request.requestNumber}
                        </span>

                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[request.status] || "bg-muted text-muted-foreground"}`}
                        >
                          {formatStatus(request.status)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="size-3.5" />
                          {formatDate(request.preferredDate)}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-3.5" />
                          {request.areaName}, {request.city}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Package className="size-3.5" />
                          {request.categories.length} waste categories
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {request.categories.map((category) => (
                          <span
                            key={category.categoryId}
                            className="rounded-lg bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
                          >
                            {category.categoryName}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 border-t border-border/70 pt-3 lg:min-w-48 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
                      <div className="lg:text-right">
                        <p className="text-[11px] text-muted-foreground">
                          Estimated Fee
                        </p>
                        <p className="mt-1 text-base font-bold text-heading">
                          {formatCurrency(request.estimatedTotalFee)}
                        </p>
                      </div>

                      <Button asChild size="sm" variant="outline">
                        <Link href={`/dashboard/requests/${encodeURIComponent(request._id)}`}>
                          View Details
                          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!loading && !error && requests.length > 0 && (
            <p className="text-center text-xs text-muted-foreground">
              Showing {requests.length} collection request(s)
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
