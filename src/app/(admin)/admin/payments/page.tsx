"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { EmptyState } from "@/components/data-display/empty-state";
import { Pagination, type PaginationMeta } from "@/components/data-display/pagination";
import { paymentService } from "@/features/payments/services/payment.service";
import type { PaymentRecord } from "@/features/payments/types/payment.types";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function AdminPaymentsPage() {
  const [items, setItems] = useState<PaymentRecord[]>([]);
  const [summary, setSummary] = useState({ totalPaidAmount: 0, paidCount: 0 });
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await paymentService.getAdminPayments({
        page,
        limit: 15,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== "ALL" ? { status } : {}),
        sort,
      });
      setItems(data.items);
      setSummary(data.summary);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to load payments."));
    } finally {
      setLoading(false);
    }
  }, [page, search, sort, status]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Payment Records (USD)"
        description="Monitor verified Stripe transactions across all collection requests."
        actions={
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-2xl border-border shadow-xs">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">
              Verified Paid Transactions
            </p>
            <p className="mt-2 text-2xl font-bold text-heading">
              {loading ? "—" : summary.paidCount}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-xs">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">
              Total Verified Revenue (USD)
            </p>
            <p className="mt-2 text-2xl font-bold text-primary">
              {loading ? "—" : formatCurrency(summary.totalPaidAmount)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border shadow-xs">
        <CardHeader className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search request #, transaction ID or session ID..."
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
            <option value="ALL">All Statuses</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="UNPAID">Unpaid</option>
            <option value="FAILED">Failed</option>
          </select>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as "newest" | "oldest");
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
            aria-label="Sort payment records"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </CardHeader>

        <CardContent className="space-y-5">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No payment records found"
              description="Transactions will appear here once customers begin paying via Stripe."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-4">Request</th>
                    <th className="py-3 pr-4">Transaction ID</th>
                    <th className="py-3 pr-4">Gateway</th>
                    <th className="py-3 pr-4">Amount (USD)</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((p) => (
                    <tr key={p._id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4 font-bold text-heading">
                        {p.requestNumber}
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">
                        {p.transactionId || "—"}
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {p.gateway || "Stripe"}
                      </td>
                      <td className="py-3 pr-4 font-bold text-heading">
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {formatDateTime(p.paidAt || p.createdAt)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={p.status} />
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
