﻿"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, Eye, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { EmptyState } from "@/components/data-display/empty-state";
import { paymentService } from "@/features/payments/services/payment.service";
import type { PaymentRecord } from "@/features/payments/types/payment.types";
import { formatCurrency, formatDateTime } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<PaymentRecord | null>(null);

  const load = useCallback(async (query?: string) => {
    try {
      const data = await paymentService.getPayments(query);
      setPayments(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to load payment history."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const totalPaid = payments
    .filter((p) => p.status === "PAID")
    .reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Customer Portal"
        title="Payment History"
        description="View your verified Stripe payment records and receipts in USD."
        actions={
          <Button
            variant="outline"
            onClick={() => { setLoading(true); void load(search); }}
            disabled={loading}
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="rounded-2xl border-border shadow-xs">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Total Transactions</p>
            <p className="mt-2 text-2xl font-bold text-heading">
              {loading ? "—" : payments.length}
            </p>
          </CardContent>
        </Card>
        <Card className="rounded-2xl border-border shadow-xs">
          <CardContent className="p-5">
            <p className="text-xs text-muted-foreground">Total Paid (USD)</p>
            <p className="mt-2 text-2xl font-bold text-primary">
              {loading ? "—" : formatCurrency(totalPaid)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border shadow-xs">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Transactions</CardTitle>
          <form
            className="flex w-full gap-2 sm:w-80"
            onSubmit={(e) => {
              e.preventDefault();
              setLoading(true);
              void load(search);
            }}
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search request number..."
                className="pl-9"
              />
            </div>
            <Button type="submit" size="sm" className="h-10" disabled={loading}>
              Search
            </Button>
          </form>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full rounded-xl" />
              ))}
            </div>
          ) : payments.length === 0 ? (
            <EmptyState
              icon={CreditCard}
              title="No payment records yet"
              description="Once a collection is completed and weighed, your payment transactions will appear here."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-semibold uppercase text-muted-foreground">
                    <th className="py-3 pr-4">Request</th>
                    <th className="py-3 pr-4">Transaction ID</th>
                    <th className="py-3 pr-4">Amount</th>
                    <th className="py-3 pr-4">Method</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {payments.map((payment) => (
                    <tr key={payment._id} className="hover:bg-muted/30">
                      <td className="py-3.5 pr-4 font-semibold text-heading">
                        {payment.requestNumber}
                      </td>
                      <td className="py-3.5 pr-4 font-mono text-xs text-muted-foreground">
                        {payment.transactionId || "—"}
                      </td>
                      <td className="py-3.5 pr-4 font-bold text-heading">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="py-3.5 pr-4 text-muted-foreground">
                        {payment.method || payment.gateway || "Stripe"}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-muted-foreground">
                        {formatDateTime(payment.paidAt || payment.createdAt)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <StatusBadge status={payment.status} />
                      </td>
                      <td className="py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelected(payment)}
                        >
                          <Eye className="size-3.5" />
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        title="Payment Details"
        description={selected?.requestNumber}
      >
        {selected && (
          <div className="space-y-3 text-sm">
            {[
              ["Status", selected.status],
              ["Amount", formatCurrency(selected.amount)],
              ["Currency", selected.currency || "USD"],
              ["Gateway", selected.gateway || "Stripe"],
              ["Method", selected.method || "CARD"],
              ["Transaction ID", selected.transactionId || "Pending"],
              ["Session ID", selected.stripeCheckoutSessionId || "—"],
              [
                "Date",
                formatDateTime(selected.paidAt || selected.createdAt),
              ],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-start justify-between gap-4 border-b border-border pb-2 last:border-0"
              >
                <span className="text-muted-foreground">{label}</span>
                <span className="max-w-[60%] break-all text-right font-medium text-heading">
                  {value}
                </span>
              </div>
            ))}
          </div>
        )}
      </Dialog>
    </div>
  );
}
