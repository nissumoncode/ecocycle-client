"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CreditCard,
  Loader2,
  MapPin,
  Package,
  Recycle,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { requestService } from "@/features/requests/services/request.service";
import { paymentService } from "@/features/payments/services/payment.service";
import { recyclingService } from "@/features/recycling/services/recycling.service";
import type { CollectionRequest } from "@/features/requests/types/request.types";
import type { RecyclingRecord } from "@/features/recycling/types/recycling.types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeight,
} from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function CustomerRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id ?? "";

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [recyclingRecords, setRecyclingRecords] = useState<RecyclingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [paying, setPaying] = useState(false);

  const load = useCallback(async () => {
    if (!requestId) return;
    try {
      setLoading(true);
      setError("");
      const data = await requestService.getRequestById(requestId);
      setRequest(data);

      try {
        const rec = await recyclingService.getByRequestId(requestId);
        setRecyclingRecords(rec.records ?? []);
      } catch {
        setRecyclingRecords([]);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load request details."));
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const canCancel =
    request != null &&
    ["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status);

  const canPay =
    request != null &&
    request.status === "AWAITING_PAYMENT" &&
    request.paymentStatus !== "PAID" &&
    (request.finalFee ?? 0) > 0;

  const handleCancel = async () => {
    if (!request) return;
    try {
      setCancelling(true);
      await requestService.cancelRequest(request._id);
      toast.success("Collection request cancelled.");
      setCancelOpen(false);
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to cancel request."));
    } finally {
      setCancelling(false);
    }
  };

  const handlePayNow = async () => {
    if (!request) return;
    try {
      setPaying(true);
      const session = await paymentService.createCheckout(request._id);
      window.location.assign(session.checkoutUrl);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to start Stripe checkout."));
      setPaying(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-[500px] w-full rounded-2xl" />;
  }

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/requests">
            <ArrowLeft className="size-4" />
            Back to Requests
          </Link>
        </Button>
        <Card className="p-8 text-center">
          <p className="font-semibold text-heading">
            {error || "Request not found."}
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard/requests">
            <ArrowLeft className="size-4" />
            My Requests
          </Link>
        </Button>
      </div>

      <PageHeader
        eyebrow="Request Details"
        title={request.requestNumber}
        description={`Submitted on ${formatDateTime(request.createdAt)}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} />
            <StatusBadge
              status={request.paymentStatus}
              label={`Payment: ${request.paymentStatus}`}
            />
            {canPay && (
              <Button onClick={() => void handlePayNow()} disabled={paying}>
                {paying ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CreditCard className="size-4" />
                )}
                Pay {formatCurrency(request.finalFee)}
              </Button>
            )}
            {canCancel && (
              <Button
                variant="destructive"
                onClick={() => setCancelOpen(true)}
              >
                <XCircle className="size-4" />
                Cancel Request
              </Button>
            )}
          </div>
        }
      />

      {request.status === "REJECTED" && request.rejectionReason && (
        <div className="rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm">
          <p className="font-bold text-destructive">Rejection Reason</p>
          <p className="mt-1 text-foreground">{request.rejectionReason}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="rounded-2xl border-border shadow-xs">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="size-4 text-primary" />
                Waste Categories &amp; Fees (USD)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {request.categories.map((cat) => (
                <div
                  key={cat.categoryId}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-border p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    {cat.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cat.imageUrl}
                        alt={cat.categoryName}
                        className="size-12 rounded-lg border border-border object-cover"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-heading">
                        {cat.categoryName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Est: {formatWeight(cat.estimatedWeight)}
                        {cat.actualWeight != null
                          ? ` · Actual: ${formatWeight(cat.actualWeight)}`
                          : ""}
                        {" · "}
                        {formatCurrency(cat.unitPrice)}/kg
                      </p>
                      {cat.description && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {cat.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-muted-foreground">
                      {cat.actualWeight != null ? "Final" : "Estimated"}
                    </p>
                    <p className="font-bold text-heading">
                      {formatCurrency(
                        cat.actualWeight != null
                          ? cat.actualWeight * cat.unitPrice
                          : cat.estimatedFee
                      )}
                    </p>
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Estimated Total</p>
                  <p className="font-semibold text-heading">
                    {formatCurrency(request.estimatedTotalFee)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    Final Verified Fee
                  </p>
                  <p className="text-xl font-extrabold text-primary">
                    {request.finalFee != null
                      ? formatCurrency(request.finalFee)
                      : "Pending collection"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {(request.recyclingSummary || recyclingRecords.length > 0) && (
            <Card className="rounded-2xl border-border shadow-xs">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Recycle className="size-4 text-primary" />
                  Recycling Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {request.recyclingSummary && (
                  <p className="text-sm text-muted-foreground">
                    {request.recyclingSummary}
                  </p>
                )}
                {recyclingRecords.map((rec) => (
                  <div
                    key={rec._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-heading">
                        {rec.categoryName}
                      </p>
                      {rec.recyclingCenterName && (
                        <p className="text-muted-foreground">
                          Center: {rec.recyclingCenterName}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-emerald-600 dark:text-emerald-400">
                        Recyclable: {formatWeight(rec.recyclableWeight)}
                      </span>
                      <span className="text-muted-foreground">
                        Non-recyclable: {formatWeight(rec.nonRecyclableWeight)}
                      </span>
                      <StatusBadge status={rec.status} />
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
              <CardTitle className="text-base">Pickup &amp; Operator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  {request.pickupAddress}, {request.areaName}, {request.city}
                </span>
              </div>
              <div className="flex items-start gap-2 text-muted-foreground">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p>Preferred: {formatDate(request.preferredDate)} ({request.timeSlot})</p>
                  {request.scheduledPickupDate && (
                    <p className="mt-1 font-medium text-heading">
                      Scheduled: {formatDate(request.scheduledPickupDate)}{" "}
                      {request.scheduledPickupTime}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-start gap-2 text-muted-foreground">
                <UserRound className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  Operator:{" "}
                  <span className="font-medium text-heading">
                    {request.assignedOperatorName || "Not assigned yet"}
                  </span>
                </span>
              </div>
              {request.operatorNotes && (
                <div className="rounded-xl bg-muted/40 p-3 text-xs text-muted-foreground">
                  <p className="font-semibold text-heading">Operator Notes</p>
                  <p className="mt-1">{request.operatorNotes}</p>
                </div>
              )}
              {request.collectionProofImage && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-heading">
                    Collection Proof
                  </p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={request.collectionProofImage}
                    alt="Collection proof"
                    className="h-40 w-full rounded-xl border border-border object-cover"
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base">Status Timeline</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {request.timeline.map((item, idx) => (
                <div key={`${item.status}-${idx}`} className="flex gap-3">
                  <div className="mt-1 size-2.5 shrink-0 rounded-full bg-primary" />
                  <div className="space-y-0.5">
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

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Cancel Collection Request"
        description={`Are you sure you want to cancel request ${request.requestNumber}? This action cannot be undone.`}
        confirmLabel="Yes, Cancel Request"
        variant="destructive"
        loading={cancelling}
        onConfirm={() => void handleCancel()}
      />
    </div>
  );
}
