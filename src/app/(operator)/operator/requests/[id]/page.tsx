"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Package,
  Recycle,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { collectionService } from "@/features/collections/services/collection.service";
import type { OperatorAssignment } from "@/features/collections/types/collection.types";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatWeight,
} from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

const timeSlots = [
  "08:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "12:00 PM - 02:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
];

export default function OperatorRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const requestId = params?.id ?? "";

  const [request, setRequest] = useState<OperatorAssignment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Schedule state
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState(timeSlots[0]!);

  // Collection state
  const [actualWeights, setActualWeights] = useState<Record<string, string>>(
    {}
  );
  const [operatorNotes, setOperatorNotes] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState("");

  useEffect(() => {
    return () => {
      if (proofPreview.startsWith("blob:")) {
        URL.revokeObjectURL(proofPreview);
      }
    };
  }, [proofPreview]);

  const load = useCallback(async () => {
    if (!requestId) return;
    try {
      setLoading(true);
      setError("");
      const data = await collectionService.getAssignmentById(requestId);
      setRequest(data);

      setScheduledDate(
        data.scheduledPickupDate
          ? data.scheduledPickupDate.slice(0, 10)
          : data.preferredDate.slice(0, 10)
      );
      setScheduledTime(
        data.scheduledPickupTime || data.timeSlot || timeSlots[0]!
      );
      setOperatorNotes(data.operatorNotes ?? "");

      const initialWeights: Record<string, string> = {};
      for (const cat of data.categories) {
        initialWeights[cat.categoryId] =
          cat.actualWeight != null
            ? String(cat.actualWeight)
            : String(cat.estimatedWeight);
      }
      setActualWeights(initialWeights);
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to load assigned request."));
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const handleSchedule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!request) return;
    if (!scheduledDate || !scheduledTime) {
      toast.error("Please select confirmed pickup date and time slot.");
      return;
    }

    if (scheduledDate < new Date().toISOString().slice(0, 10)) {
      toast.error("Scheduled pickup date cannot be in the past.");
      return;
    }

    try {
      setSubmitting(true);
      const updated = await collectionService.updateStatus(request._id, {
        status: "SCHEDULED",
        scheduledPickupDate: new Date(`${scheduledDate}T12:00:00`).toISOString(),
        scheduledPickupTime: scheduledTime,
        ...(operatorNotes.trim()
          ? { operatorNotes: operatorNotes.trim() }
          : {}),
      });
      setRequest(updated);
      toast.success("Pickup scheduled successfully.");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to schedule pickup."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleCollect = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!request) return;

    const weights = request.categories.map((cat) => ({
      categoryId: cat.categoryId,
      actualWeight: Number(actualWeights[cat.categoryId]),
    }));

    for (const item of weights) {
      if (!Number.isFinite(item.actualWeight) || item.actualWeight <= 0 || item.actualWeight > 100000) {
        toast.error("Actual weight must be a positive number for every category.");
        return;
      }
    }

    try {
      setSubmitting(true);
      const updated = await collectionService.updateStatus(request._id, {
        status: "COLLECTED",
        actualWeights: weights,
        ...(operatorNotes.trim()
          ? { operatorNotes: operatorNotes.trim() }
          : {}),
        ...(proofFile ? { collectionProof: proofFile } : {}),
      });
      setRequest(updated);
      setProofFile(null);
      setProofPreview("");
      toast.success(
        `Collection recorded! Final fee: ${formatCurrency(updated.finalFee)}`
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to record collection."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPEG, PNG, and WEBP images are allowed.");
      e.currentTarget.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Proof image must be 5 MB or smaller.");
      e.currentTarget.value = "";
      return;
    }
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  if (loading) return <Skeleton className="h-[520px] w-full rounded-2xl" />;

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/operator/requests">
            <ArrowLeft className="size-4" />
            Back to Assigned Requests
          </Link>
        </Button>
        <Card className="p-8 text-center">
          <p className="font-semibold text-heading">
            {error || "Assigned request not found."}
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/operator/requests">
            <ArrowLeft className="size-4" />
            Assigned Requests
          </Link>
        </Button>
      </div>

      <PageHeader
        eyebrow="Operator Workspace"
        title={request.requestNumber}
        description={`Preferred pickup: ${formatDate(request.preferredDate)} (${request.timeSlot})`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={request.status} />
            <StatusBadge
              status={request.paymentStatus}
              label={`Payment: ${request.paymentStatus}`}
            />
            {request.status === "PAID" && (
              <Button asChild size="sm">
                <Link href="/operator/recycling">
                  <Recycle className="size-4" />
                  Process Recycling
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Customer & Request Info */}
          <Card className="rounded-2xl border-border shadow-xs">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="size-4 text-primary" />
                Waste Categories
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {request.categories.map((cat) => (
                <div
                  key={cat.categoryId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-4"
                >
                  <div>
                    <p className="font-semibold text-heading">
                      {cat.categoryName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Estimated: {formatWeight(cat.estimatedWeight)} · Saved Rate:{" "}
                      {formatCurrency(cat.unitPrice)}/kg
                      {cat.actualWeight != null
                        ? ` · Actual: ${formatWeight(cat.actualWeight)}`
                        : ""}
                    </p>
                    {cat.description && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {cat.description}
                      </p>
                    )}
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
              <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
                <span className="text-muted-foreground">
                  {request.finalFee != null
                    ? "Verified Final Fee (USD)"
                    : "Estimated Total (USD)"}
                </span>
                <span className="text-xl font-extrabold text-primary">
                  {formatCurrency(
                    request.finalFee ?? request.estimatedTotalFee
                  )}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Step 1: Confirm Pickup Schedule */}
          {request.status === "APPROVED" && (
            <Card className="rounded-2xl border-primary/30 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CalendarClock className="size-4 text-primary" />
                  Confirm Pickup Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSchedule} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="sched-date">Confirmed Pickup Date *</Label>
                      <Input
                        id="sched-date"
                        type="date"
                        value={scheduledDate}
                        onChange={(e) => setScheduledDate(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sched-time">Confirmed Time Slot *</Label>
                      <select
                        id="sched-time"
                        value={scheduledTime}
                        onChange={(e) => setScheduledTime(e.target.value)}
                        className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                      >
                        {timeSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sched-notes">Operator Notes (optional)</Label>
                    <Textarea
                      id="sched-notes"
                      value={operatorNotes}
                      onChange={(e) => setOperatorNotes(e.target.value)}
                      placeholder="Any arrival instructions for the customer..."
                      maxLength={2000}
                    />
                  </div>
                  <Button type="submit" disabled={submitting} className="rounded-xl">
                    {submitting && <Loader2 className="size-4 animate-spin" />}
                    Confirm Schedule
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Record Actual Weights & Collection Proof */}
          {request.status === "SCHEDULED" && (
            <Card className="rounded-2xl border-primary/30 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <CheckCircle2 className="size-4 text-primary" />
                  Record Waste Collection &amp; Actual Weights
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  The backend automatically calculates the final USD fee from
                  actual weights × saved unit prices and moves the request to{" "}
                  <strong>AWAITING_PAYMENT</strong>.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCollect} className="space-y-5">
                  <div className="space-y-3">
                    {request.categories.map((cat) => (
                      <div
                        key={cat.categoryId}
                        className="grid items-center gap-3 rounded-xl border border-border bg-muted/20 p-4 sm:grid-cols-3"
                      >
                        <div className="sm:col-span-2">
                          <p className="text-sm font-semibold text-heading">
                            {cat.categoryName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Estimated: {formatWeight(cat.estimatedWeight)} · Rate:{" "}
                            {formatCurrency(cat.unitPrice)}/kg
                          </p>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Actual Weight (kg) *</Label>
                          <Input
                            type="number"
                            min="0.01"
                            step="0.01"
                            max="100000"
                            required
                            value={actualWeights[cat.categoryId] ?? ""}
                            onChange={(e) =>
                              setActualWeights((prev) => ({
                                ...prev,
                                [cat.categoryId]: e.target.value,
                              }))
                            }
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <Label>Collection Proof Image (optional)</Label>
                    <div className="flex items-center gap-4">
                      <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-4 text-xs font-medium text-heading hover:bg-muted">
                        <ImagePlus className="size-4" />
                        {proofFile ? "Change Proof Photo" : "Upload Proof Photo"}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleProofChange}
                          className="sr-only"
                        />
                      </label>
                      {proofPreview && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={proofPreview}
                          alt="Proof preview"
                          className="size-14 rounded-xl border border-border object-cover"
                        />
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="collect-notes">Collection Notes (optional)</Label>
                    <Textarea
                      id="collect-notes"
                      value={operatorNotes}
                      onChange={(e) => setOperatorNotes(e.target.value)}
                      placeholder="Condition of waste or weighing notes..."
                    />
                  </div>

                  <Button type="submit" disabled={submitting} className="rounded-xl">
                    {submitting && <Loader2 className="size-4 animate-spin" />}
                    Submit Collection &amp; Calculate Final Fee
                  </Button>
                </form>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card className="rounded-2xl border-border shadow-xs">
            <CardHeader>
              <CardTitle className="text-base">Customer &amp; Location</CardTitle>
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
              {request.instructions && (
                <div className="rounded-xl bg-muted/40 p-3 text-xs text-muted-foreground">
                  <p className="font-semibold text-heading">
                    Customer Instructions
                  </p>
                  <p className="mt-1">{request.instructions}</p>
                </div>
              )}
              {request.collectionProofImage && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-heading">
                    Uploaded Collection Proof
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
    </div>
  );
}
