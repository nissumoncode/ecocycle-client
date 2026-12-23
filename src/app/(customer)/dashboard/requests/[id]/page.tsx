"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  MapPin,
  Package,
  Receipt,
  UserRound,
  Weight,
  ClipboardList,
  AlertCircle,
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
import { paymentService } from "@/features/payments/services/payment.service";
import type { CollectionRequest } from "@/features/requests/types/request.types";

import {
  formatCurrency,
  formatDate,
  formatStatus,
  formatWeight,
} from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api";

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

const paymentStyles: Record<string, string> = {
  UNPAID: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  PENDING: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  PAID: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  FAILED: "bg-red-500/10 text-red-700 dark:text-red-400",
  REFUNDED: "bg-violet-500/10 text-violet-700 dark:text-violet-400",
};

function DetailItem({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-heading">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function CustomerRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const requestId = params.id;

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const fetchRequest = useCallback(async () => {
    if (!requestId) return;

    setLoading(true);
    setError("");

    try {
      const data = await requestService.getRequestById(requestId);
      setRequest(data);
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        "Unable to load request details."
      );
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    void fetchRequest();
  }, [fetchRequest]);

  const handlePayment = async () => {
    if (!request || checkoutLoading) return;

    setCheckoutLoading(true);

    try {
      const checkout = await paymentService.createCheckout(request._id);

      window.location.assign(checkout.checkoutUrl);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Unable to start Stripe Checkout.")
      );
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-56 animate-pulse rounded-lg bg-muted" />
        <div className="h-36 animate-pulse rounded-2xl bg-muted" />
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          <div className="h-64 animate-pulse rounded-2xl bg-muted" />
        </div>
        <div className="h-52 animate-pulse rounded-2xl bg-muted" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center px-5 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-7" />
        </span>
        <h1 className="mt-5 text-xl font-bold text-heading">
          Request details unavailable
        </h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          {error || "The requested collection record could not be found."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => void fetchRequest()}>
            Try Again
          </Button>
          <Button asChild>
            <Link href="/dashboard/requests">Back to Requests</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <Button asChild variant="ghost" size="sm" className="-ml-2 mb-3">
          <Link href="/dashboard/requests">
            <ArrowLeft className="size-4" />
            Back to Requests
          </Link>
        </Button>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
              <ClipboardList className="size-4 text-primary" />
              Customer Dashboard
              <span>/</span>
              Request Details
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-heading sm:text-3xl">
              Request Details
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Review your collection request information and progress.
            </p>
          </div>

          <span
            className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold ${
              statusStyles[request.status] || "bg-muted text-muted-foreground"
            }`}
          >
            {formatStatus(request.status)}
          </span>
        </div>
      </div>

      <Card className="overflow-hidden rounded-2xl border-border/80 shadow-sm">
        <div className="h-1.5 bg-primary" />
        <CardContent className="px-5 py-5 sm:px-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                REQUEST NUMBER
              </p>
              <p className="mt-1 text-xl font-bold tracking-wide text-heading">
                {request.requestNumber}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Submitted on {formatDate(request.createdAt)}
              </p>
            </div>

            <div className="rounded-xl bg-primary/5 px-4 py-3 sm:min-w-44">
              <p className="text-xs text-muted-foreground">Current Status</p>
              <p className="mt-1 font-semibold text-primary">
                {formatStatus(request.status)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-base">
              <MapPin className="size-4 text-primary" />
              Pickup Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 px-5 pb-5 sm:px-6">
            <DetailItem
              label="Pickup Address"
              value={request.pickupAddress}
              icon={MapPin}
            />
            <DetailItem
              label="Area and City"
              value={`${request.areaName}, ${request.city}`}
              icon={MapPin}
            />
            <DetailItem
              label="Preferred Date"
              value={formatDate(request.preferredDate)}
              icon={CalendarDays}
            />
            <DetailItem
              label="Preferred Time Slot"
              value={request.timeSlot}
              icon={Clock3}
            />
            {request.instructions && (
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Additional Instructions
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-heading">
                  {request.instructions}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRound className="size-4 text-primary" />
              Collection Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 px-5 pb-5 sm:px-6">
            <DetailItem
              label="Customer Name"
              value={request.customerName}
              icon={UserRound}
            />
            <DetailItem
              label="Email Address"
              value={request.customerEmail}
              icon={Receipt}
            />
            {request.customerPhone && (
              <DetailItem
                label="Phone Number"
                value={request.customerPhone}
                icon={CreditCard}
              />
            )}
            <DetailItem
              label="Assigned Operator"
              value={request.assignedOperatorName || "Not assigned yet"}
              icon={UserRound}
            />
            {request.operatorNotes && (
              <div className="rounded-xl bg-muted/50 p-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Operator Notes
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-heading">
                  {request.operatorNotes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-2xl border-border/80 shadow-sm">
        <CardHeader className="px-5 pb-2 sm:px-6">
          <CardTitle className="flex items-center gap-2 text-base">
            <Package className="size-4 text-primary" />
            Waste Category Details
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Estimated and actual collected weights for each category.
          </p>
        </CardHeader>

        <CardContent className="space-y-3 px-5 pb-5 sm:px-6">
          {request.categories.map((category) => (
            <div
              key={category.categoryId}
              className="rounded-xl border border-border/80 p-4"
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div className="min-w-0">
                  <h3 className="font-semibold text-heading">
                    {category.categoryName}
                  </h3>
                  {category.description && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {category.description}
                    </p>
                  )}
                </div>
                <span className="w-fit rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
                  {formatCurrency(category.unitPrice)} / kg
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">
                    Estimated Weight
                  </p>
                  <p className="mt-1 text-sm font-bold text-heading">
                    {formatWeight(category.estimatedWeight)}
                  </p>
                </div>
                <div className="rounded-lg bg-muted/50 p-3">
                  <p className="text-xs text-muted-foreground">
                    Actual Collected Weight
                  </p>
                  <p className="mt-1 text-sm font-bold text-heading">
                    {category.actualWeight == null
                      ? "Not collected yet"
                      : formatWeight(category.actualWeight)}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-3 text-sm">
                <span className="text-muted-foreground">Estimated Fee</span>
                <span className="font-semibold text-heading">
                  {formatCurrency(category.estimatedFee)}
                </span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-base">
              <Receipt className="size-4 text-primary" />
              Fee Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 px-5 pb-5 sm:px-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Estimated Total Fee</span>
              <span className="font-semibold text-heading">
                {formatCurrency(request.estimatedTotalFee)}
              </span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Actual Collected Weight</span>
              <span className="font-semibold text-heading">
                {request.actualWeight == null
                  ? "Pending"
                  : formatWeight(request.actualWeight)}
              </span>
            </div>

            <div className="border-t border-border pt-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-heading">
                    Final Collection Fee
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Calculated from actual collected weights
                  </p>
                </div>
                <p className="text-xl font-bold text-primary">
                  {request.finalFee == null
                    ? "Pending"
                    : formatCurrency(request.finalFee)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm text-muted-foreground">
                Payment Status
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  paymentStyles[request.paymentStatus] ||
                  "bg-muted text-muted-foreground"
                }`}
              >
                {formatStatus(request.paymentStatus)}
              </span>
            </div>

            {request.paymentStatus === "PAID" && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 p-3 text-sm text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="size-4 shrink-0" />
                Payment has been completed.
              </div>
            )}

            {request.status === "AWAITING_PAYMENT" &&
              request.paymentStatus !== "PAID" && (
                <div className="space-y-3 border-t border-border pt-4">
                  <Button
                    type="button"
                    className="w-full"
                    onClick={() => void handlePayment()}
                    disabled={checkoutLoading}
                  >
                    <CreditCard className="size-4" />
                    {checkoutLoading
                      ? "Connecting to Stripe..."
                      : request.paymentStatus === "FAILED"
                        ? "Retry Payment"
                        : "Pay Now"}
                  </Button>

                  <p className="text-center text-xs text-muted-foreground">
                    Secure payment powered by Stripe.
                  </p>
                </div>
              )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="flex items-center gap-2 text-base">
              <ClipboardList className="size-4 text-primary" />
              Request Timeline
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Track the recorded progress of your request.
            </p>
          </CardHeader>

          <CardContent className="px-5 pb-5 sm:px-6">
            {request.timeline.length === 0 ? (
              <p className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">
                No timeline updates are available yet.
              </p>
            ) : (
              <div className="space-y-0">
                {request.timeline.map((item, index) => (
                  <div key={`${item.status}-${item.createdAt}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
                    <div className="relative flex w-5 shrink-0 justify-center">
                      <span className="z-10 mt-0.5 flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <CheckCircle2 className="size-3.5" />
                      </span>
                      {index !== request.timeline.length - 1 && (
                        <span className="absolute top-6 h-full w-px bg-border" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-heading">
                        {formatStatus(item.status)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatDate(item.createdAt)}
                      </p>
                      {item.note && (
                        <p className="mt-2 text-sm leading-5 text-muted-foreground">
                          {item.note}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {request.recyclingSummary && (
        <Card className="rounded-2xl border-border/80 shadow-sm">
          <CardHeader className="px-5 pb-2 sm:px-6">
            <CardTitle className="text-base">
              Recycling Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 sm:px-6">
            <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
              {request.recyclingSummary}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

