"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Loader2,
  MapPin,
  Package,
  Recycle,
  UserCheck,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog } from "@/components/ui/dialog";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import {
  requestService,
  type AdminRequestDetails,
} from "@/features/requests/services/request.service";
import { operatorService } from "@/features/operators/services/operator.service";
import { collectionService } from "@/features/collections/services/collection.service";
import type { OperatorItem } from "@/features/operators/types/operator.types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeight,
} from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function AdminRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id ?? "";

  const [request, setRequest] = useState<AdminRequestDetails | null>(null);
  const [operators, setOperators] = useState<OperatorItem[]>([]);
  const [selectedOperatorId, setSelectedOperatorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const load = useCallback(async () => {
    if (!requestId) return;
    try {
      setLoading(true);
      const [details, opData] = await Promise.all([
        requestService.getAdminRequestById(requestId),
        operatorService.getOperators({ status: "active", limit: 100 }),
      ]);
      setRequest(details);
      setOperators(opData.items);
      setSelectedOperatorId(details.assignedOperatorId ?? "");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load request details."));
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const handleAssign = async () => {
    if (!request || !selectedOperatorId) {
      toast.error("Please select an active operator.");
      return;
    }
    try {
      setActing(true);
      if ((request.status === "APPROVED" || request.status === "SCHEDULED") && request.assignedOperatorId) {
        await collectionService.reassignOperator(
          request._id,
          selectedOperatorId
        );
        toast.success("Operator reassigned successfully.");
      } else {
        await collectionService.assignOperator(request._id, selectedOperatorId);
        toast.success("Request approved and operator assigned.");
      }
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to assign operator."));
    } finally {
      setActing(false);
    }
  };

  const handleReject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!request) return;
    if (rejectionReason.trim().length < 5) {
      toast.error("Rejection reason must be at least 5 characters.");
      return;
    }
    try {
      setActing(true);
      await collectionService.rejectRequest(
        request._id,
        rejectionReason.trim()
      );
      toast.success("Request rejected.");
      setRejectOpen(false);
      setRejectionReason("");
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to reject request."));
    } finally {
      setActing(false);
    }
  };

  if (loading) return <Skeleton className="h-[520px] w-full rounded-2xl" />;
  if (!request) {
    return (
      <Card className="p-8 text-center">
        <p className="font-semibold text-heading">Request not found.</p>
      </Card>
    );
  }

  const canAssignOrReject =
    request.status === "REQUESTED" || request.status === "APPROVED" || request.status === "SCHEDULED";

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm">
        <Link href="/admin/requests">
          <ArrowLeft className="size-4" />
          Back to Requests
        </Link>
      </Button>

      <PageHeader
        eyebrow="Admin Console"
        title={request.requestNumber}
        description={`Submitted ${formatDateTime(request.createdAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} />
            <StatusBadge
              status={request.paymentStatus}
              label={`Payment: ${request.paymentStatus}`}
            />
            {canAssignOrReject && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setRejectOpen(true)}
              >
                <XCircle className="size-4" />
                Reject Request
              </Button>
            )}
          </div>
        }
      />

      {request.status === "REJECTED" && request.rejectionReason && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm">
          <p className="font-bold text-destructive">Saved Rejection Reason</p>
          <p className="mt-1">{request.rejectionReason}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {canAssignOrReject && (
            <Card className="rounded-2xl border-primary/30 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <UserCheck className="size-4 text-primary" />
                  {request.assignedOperatorId
                    ? "Reassign Operator"
                    : "Approve & Assign Operator"}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="operator-select">Active Operator</Label>
                  <select
                    id="operator-select"
                    value={selectedOperatorId}
                    onChange={(e) => setSelectedOperatorId(e.target.value)}
                    className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
                  >
                    <option value="">Select active operator...</option>
                    {operators.map((op) => (
                      <option key={op.id} value={op.id}>
                        {op.name} ({op.email}) {"\u2014"} {op.stats.totalAssigned} assigned
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  disabled={acting || !selectedOperatorId}
                  onClick={() => void handleAssign()}
                  className="rounded-xl"
                >
                  {acting && <Loader2 className="size-4 animate-spin" />}
                  {request.assignedOperatorId
                    ? "Reassign Operator"
                    : "Approve & Assign"}
                </Button>
              </CardContent>
            </Card>
          )}

          <Card className="rounded-2xl border-border shadow-xs">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="size-4 text-primary" />
                Categories &amp; Fees (USD)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {request.categories.map((cat) => (
                <div
                  key={cat.categoryId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-heading">
                      {cat.categoryName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Est: {formatWeight(cat.estimatedWeight)}
                      {cat.actualWeight != null
                        ? ` \u00B7 Actual: ${formatWeight(cat.actualWeight)}`
                        : ""}{" "}
                      {"\u00B7"} {formatCurrency(cat.unitPrice)}/kg
                    </p>
                  </div>
                  <span className="font-bold text-heading">
                    {formatCurrency(
                      cat.actualWeight != null
                        ? cat.actualWeight * cat.unitPrice
                        : cat.estimatedFee
                    )}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
                <span className="text-muted-foreground">
                  Estimated: {formatCurrency(request.estimatedTotalFee)}
                </span>
                <span className="text-lg font-extrabold text-primary">
                  Final:{" "}
                  {request.finalFee != null
                    ? formatCurrency(request.finalFee)
                    : "Pending"}
                </span>
              </div>
            </CardContent>
          </Card>

          {request.recyclingRecords && request.recyclingRecords.length > 0 && (
            <Card className="rounded-2xl border-border shadow-xs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Recycle className="size-4 text-primary" />
                  Recycling Records
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                {request.recyclingRecords.map((r) => (
                  <div
                    key={r._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-3"
                  >
                    <div>
                      <p className="font-semibold text-heading">
                        {r.categoryName}
                      </p>
                      {r.recyclingCenterName && (
                        <p className="text-muted-foreground">
                          Center: {r.recyclingCenterName}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-emerald-600 dark:text-emerald-400">
                        Recyclable: {formatWeight(r.recyclableWeight)}
                      </span>
                      <span className="text-muted-foreground">
                        Non-Recyclable: {formatWeight(r.nonRecyclableWeight)}
                      </span>
                      <StatusBadge status={r.status} />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="rounded-2xl border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base">Customer &amp; Pickup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2 text-muted-foreground">
                <UserRound className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-heading">
                    {request.customerName}
                  </p>
                  <p className="text-xs">{request.customerEmail}</p>
                  {request.customerPhone && (
                    <p className="text-xs">{request.customerPhone}</p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  {request.pickupAddress}, {request.areaName}, {request.city}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Preferred: {formatDate(request.preferredDate)} ({request.timeSlot})
              </p>
              <p className="text-xs text-muted-foreground">
                Assigned Operator:{" "}
                <strong className="text-heading">
                  {request.assignedOperatorName || "Unassigned"}
                </strong>
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base">Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {request.timeline.map((item, idx) => (
                <div key={`${item.status}-${idx}`} className="flex gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                  <div>
                    <p className="text-xs font-bold text-heading">
                      {item.status.replace(/_/g, " ")}
                    </p>
                    {item.note && (
                      <p className="text-xs text-muted-foreground">
                        {item.note}
                      </p>
                    )}
                    <p className="text-[10px] text-muted-foreground/80">
                      {formatDateTime(item.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={rejectOpen}
        onOpenChange={setRejectOpen}
        title="Reject Collection Request"
        description="Provide a clear reason. It will be saved and sent to the customer."
      >
        <form onSubmit={handleReject} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reject-reason">Rejection Reason *</Label>
            <Textarea
              id="reject-reason"
              required
              minLength={5}
              maxLength={1000}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Explain why this request cannot be fulfilled..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={acting}>
              {acting && <Loader2 className="size-4 animate-spin" />}
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
