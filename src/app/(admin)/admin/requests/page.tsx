﻿"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ClipboardList, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { EmptyState } from "@/components/data-display/empty-state";
import { Pagination, type PaginationMeta } from "@/components/data-display/pagination";
import { requestService } from "@/features/requests/services/request.service";
import type { CollectionRequest } from "@/features/requests/types/request.types";
import { formatCurrency, formatDate, formatStatus } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

const REQUEST_STATUSES = [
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

const PAYMENT_STATUSES = ["ALL", "UNPAID", "PENDING", "PAID", "FAILED"];

export default function AdminRequestsPage() {
  const [items, setItems] = useState<CollectionRequest[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [paymentStatus, setPaymentStatus] = useState("ALL");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await requestService.getAdminRequests({
        page,
        limit: 15,
        sort,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== "ALL" ? { status } : {}),
        ...(paymentStatus !== "ALL" ? { paymentStatus } : {}),
      });
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to load requests."));
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, status, paymentStatus]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Manage Collection Requests"
        description="Review, approve, assign operators, reassign, or reject requests before collection starts."
        actions={
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      <Card className="rounded-2xl border-border shadow-xs">
        <CardHeader className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search request #, customer, email or area..."
              className="pl-9"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
          >
            {REQUEST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "All Request Statuses" : formatStatus(s)}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <select
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value);
                setPage(1);
              }}
              className="h-10 flex-1 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
            >
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === "ALL" ? "All Payments" : formatStatus(s)}
                </option>
              ))}
            </select>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as "newest" | "oldest")}
              className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={ClipboardList}
              title="No collection requests found"
              description="Try adjusting your search or status filters."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-4">Request</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Area</th>
                    <th className="py-3 pr-4">Operator</th>
                    <th className="py-3 pr-4">Fee (USD)</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 pr-4">Payment</th>
                    <th className="py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((req) => (
                    <tr key={req._id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4">
                        <p className="font-bold text-heading">
                          {req.requestNumber}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(req.preferredDate)}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-heading">
                          {req.customerName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {req.customerEmail}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {req.areaName}, {req.city}
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {req.assignedOperatorName || "Unassigned"}
                      </td>
                      <td className="py-3 pr-4 font-bold text-heading">
                        {formatCurrency(req.finalFee ?? req.estimatedTotalFee)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={req.status} />
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={req.paymentStatus} />
                      </td>
                      <td className="py-3 text-right">
                        <Button asChild size="sm" variant="outline">
                          <Link
                            href={`/admin/requests/${encodeURIComponent(req._id)}`}
                          >
                            Manage
                            <ArrowRight className="size-3.5" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination pagination={pagination} onPageChange={setPage} />
        </CardContent>
      </Card>
    </div>
  );
}
