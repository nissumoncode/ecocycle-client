"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  RefreshCw,
  UserRound,
  Weight,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { collectionService } from "@/features/collections/services/collection.service";
import type { CollectionRequest } from "@/features/requests/types/request.types";
import { formatCurrency, formatDate, formatStatus, formatWeight } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

function getTodayDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

const fieldClass =
  "mt-2 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:disabled:bg-slate-800";

const labelClass =
  "text-sm font-medium text-slate-700 dark:text-slate-300";

export default function OperatorRequestDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const requestId = params.id;

  const [request, setRequest] = useState<CollectionRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");

  const [actualWeights, setActualWeights] = useState<Record<string, string>>({});
  const [operatorNotes, setOperatorNotes] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);

  const loadRequest = useCallback(async (refresh = false) => {
    try {
      if (refresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const data = await collectionService.getAssignmentById(requestId);

      setRequest(data);
      setScheduledDate(
        data.scheduledPickupDate
          ? data.scheduledPickupDate.slice(0, 10)
          : ""
      );
      setScheduledTime(data.scheduledPickupTime ?? "");
      setOperatorNotes(data.operatorNotes ?? "");

      if (data.categories?.length) {
        const weights: Record<string, string> = {};

        for (const category of data.categories) {
          weights[category.categoryId] =
            category.actualWeight != null
              ? String(category.actualWeight)
              : "";
        }

        setActualWeights(weights);
      }
    } catch (err) {
      const message = getApiErrorMessage(err);
      setError(message);
      if (!refresh) toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [requestId]);

  useEffect(() => {
    void loadRequest();
  }, [loadRequest]);

  const totalEstimatedWeight = useMemo(
    () =>
      request?.categories.reduce(
        (total, category) => total + category.estimatedWeight,
        0
      ) ?? 0,
    [request]
  );

  const canSchedule = request?.status === "APPROVED";
  const canCollect = request?.status === "SCHEDULED";

  async function handleSchedule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!scheduledDate || !scheduledTime) {
      toast.error("Please select the confirmed pickup date and time.");
      return;
    }

    if (scheduledDate < getTodayDate()) {
      toast.error("Pickup date cannot be in the past.");
      return;
    }

    try {
      setSubmitting(true);

      const updated = await collectionService.updateStatus(requestId, {
        status: "SCHEDULED",
        scheduledPickupDate: scheduledDate,
        scheduledPickupTime: scheduledTime,
      });

      setRequest(updated);
      toast.success("Pickup schedule saved successfully.");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCollection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!request) return;

    const weights = request.categories.map((category) => ({
      categoryId: category.categoryId,
      actualWeight: Number(actualWeights[category.categoryId]),
    }));

    const invalidWeight = weights.some(
      (item) =>
        !Number.isFinite(item.actualWeight) ||
        item.actualWeight <= 0
    );

    if (invalidWeight) {
      toast.error("Enter a valid actual weight greater than 0 for every category.");
      return;
    }

    if (proofFile && proofFile.size > 5 * 1024 * 1024) {
      toast.error("Collection proof image must be 5 MB or smaller.");
      return;
    }

    if (
      proofFile &&
      !["image/jpeg", "image/png", "image/webp"].includes(proofFile.type)
    ) {
      toast.error("Only JPG, PNG and WEBP proof images are allowed.");
      return;
    }

    try {
      setSubmitting(true);

      const updated = await collectionService.updateStatus(requestId, {
        status: "COLLECTED",
        actualWeights: weights,
        operatorNotes: operatorNotes.trim() || undefined,
        collectionProof: proofFile ?? undefined,
      });

      setRequest(updated);
      setProofFile(null);

      const totalWeight =
        updated.actualWeight ??
        updated.categories.reduce(
          (total, category) => total + (category.actualWeight ?? 0),
          0
        );

      toast.success(
        `Collection recorded. Actual total: ${formatWeight(totalWeight)}.`
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-5 pb-8">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
        <div className="h-52 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        <div className="h-72 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      </div>
    );
  }

  if (error || !request) {
    return (
      <Card className="border-slate-200 dark:border-slate-800">
        <CardContent className="p-8 text-center">
          <p className="font-medium text-red-600 dark:text-red-400">
            {error || "Request could not be found."}
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Button variant="outline" onClick={() => router.back()}>
              Go Back
            </Button>
            <Button onClick={() => void loadRequest()}>
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/operator/requests")}
            className="-ml-2 mb-2 gap-2 text-slate-500"
          >
            <ArrowLeft className="size-4" />
            Back to assigned requests
          </Button>

          <p className="text-sm font-medium text-emerald-600">
            Operator Workspace
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Request Details
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {request.requestNumber}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="rounded-full bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
            {formatStatus(request.status)}
          </span>

          <Button
            variant="outline"
            size="icon"
            onClick={() => void loadRequest(true)}
            disabled={refreshing || submitting}
            aria-label="Refresh request"
          >
            <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Card className="border-slate-200 shadow-sm dark:border-slate-800">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Package className="size-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Waste Categories</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {request.categories.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm dark:border-slate-800">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
              <Weight className="size-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Estimated Total Weight</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {formatWeight(totalEstimatedWeight)}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm dark:border-slate-800 sm:col-span-2 xl:col-span-1">
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400">
              <CalendarDays className="size-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Preferred Pickup</p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                {formatDate(request.preferredDate)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card className="border-slate-200 shadow-sm dark:border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <UserRound className="size-5 text-emerald-600" />
              Customer & Pickup Information
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Customer Name</p>
                <p className="mt-1 font-medium text-slate-900 dark:text-white">
                  {request.customerName}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Phone Number</p>
                <p className="mt-1 font-medium text-slate-900 dark:text-white">
                  {request.customerPhone || "Not provided"}
                </p>
              </div>

              <div className="sm:col-span-2">
                <p className="text-xs text-slate-500">Email Address</p>
                <p className="mt-1 break-all font-medium text-slate-900 dark:text-white">
                  {request.customerEmail}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-5 shrink-0 text-emerald-600" />
                <div>
                  <p className="text-xs text-slate-500">Pickup Address</p>
                  <p className="mt-1 font-medium text-slate-900 dark:text-white">
                    {request.pickupAddress}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {request.areaName}, {request.city}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-slate-800">
              <div>
                <p className="text-xs text-slate-500">Preferred Date</p>
                <p className="mt-1 font-medium text-slate-900 dark:text-white">
                  {formatDate(request.preferredDate)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Preferred Time</p>
                <p className="mt-1 font-medium text-slate-900 dark:text-white">
                  {request.timeSlot}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="text-xs text-slate-500">Customer Instructions</p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                {request.instructions || "No additional instructions."}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm dark:border-slate-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Package className="size-5 text-emerald-600" />
              Requested Waste Categories
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            {request.categories.map((category) => (
              <div
                key={category.categoryId}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      {category.categoryName}
                    </p>
                    {category.description && (
                      <p className="mt-1 text-sm text-slate-500">
                        {category.description}
                      </p>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-slate-500">Estimated Weight</p>
                    <p className="mt-1 font-semibold text-slate-900 dark:text-white">
                      {formatWeight(category.estimatedWeight)}
                    </p>
                  </div>
                </div>

                {category.imageUrl && (
                  <a
                    href={category.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-block text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    View customer waste image
                  </a>
                )}

                {category.actualWeight != null && (
                  <p className="mt-3 text-sm text-emerald-700 dark:text-emerald-400">
                    Actual collected: {formatWeight(category.actualWeight)}
                  </p>
                )}
              </div>
            ))}

            <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
              <span className="text-sm text-slate-500">Estimated Fee</span>
              <span className="text-lg font-bold text-slate-900 dark:text-white">
                {formatCurrency(request.estimatedTotalFee)}
              </span>
            </div>

            {request.finalFee !== null && request.finalFee !== undefined && (
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-3 dark:bg-emerald-500/10">
                <span className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                  Backend-calculated Final Fee
                </span>
                <span className="font-bold text-emerald-800 dark:text-emerald-300">
                  {formatCurrency(request.finalFee)}
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {canSchedule && (
        <Card className="border-emerald-200 shadow-sm dark:border-emerald-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CalendarDays className="size-5 text-emerald-600" />
              Confirm Pickup Schedule
            </CardTitle>
            <p className="text-sm text-slate-500">
              Select the confirmed pickup date and time for this customer.
            </p>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSchedule} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Confirmed Pickup Date
                  <input
                    type="date"
                    min={getTodayDate()}
                    required
                    value={scheduledDate}
                    onChange={(event) => setScheduledDate(event.target.value)}
                    className={fieldClass}
                    disabled={submitting}
                  />
                </label>

                <label className={labelClass}>
                  Confirmed Pickup Time
                  <input
                    type="time"
                    required
                    value={scheduledTime}
                    onChange={(event) => setScheduledTime(event.target.value)}
                    className={fieldClass}
                    disabled={submitting}
                  />
                </label>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="gap-2 bg-emerald-600 hover:bg-emerald-700"
              >
                <CalendarDays className="size-4" />
                {submitting ? "Saving Schedule..." : "Confirm & Schedule Pickup"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {canCollect && (
        <Card className="border-emerald-200 shadow-sm dark:border-emerald-900">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Weight className="size-5 text-emerald-600" />
              Record Waste Collection
            </CardTitle>
            <p className="text-sm text-slate-500">
              Enter the actual collected weight for every requested category.
              The final fee will be calculated by the backend.
            </p>
          </CardHeader>

          <CardContent>
            <div className="mb-5 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
              <p className="text-sm font-medium text-emerald-900 dark:text-emerald-300">
                Confirmed pickup schedule
              </p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-emerald-800 dark:text-emerald-200">
                <CalendarDays className="size-4" />
                {request.scheduledPickupDate
                  ? formatDate(request.scheduledPickupDate)
                  : "Date not available"}
                <Clock3 className="ml-2 size-4" />
                {request.scheduledPickupTime || "Time not available"}
              </p>
            </div>

            <form onSubmit={handleCollection} className="space-y-5">
              <div className="space-y-4">
                {request.categories.map((category) => (
                  <label
                    key={category.categoryId}
                    className="block rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {category.categoryName}
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">
                      Estimated: {formatWeight(category.estimatedWeight)}
                    </span>
                    <span className="mt-3 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Actual Collected Weight (kg)
                    </span>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      required
                      value={actualWeights[category.categoryId] ?? ""}
                      onChange={(event) =>
                        setActualWeights((previous) => ({
                          ...previous,
                          [category.categoryId]: event.target.value,
                        }))
                      }
                      placeholder="Enter actual weight in kg"
                      className={fieldClass}
                      disabled={submitting}
                    />
                  </label>
                ))}
              </div>

              <label className="block">
                <span className={labelClass}>Collection Proof Image (Optional)</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) =>
                    setProofFile(event.target.files?.[0] ?? null)
                  }
                  className="mt-2 block w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:font-medium file:text-emerald-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:file:bg-emerald-500/10 dark:file:text-emerald-400"
                  disabled={submitting}
                />
                <span className="mt-1 block text-xs text-slate-500">
                  JPG, PNG or WEBP. Maximum size: 5 MB.
                </span>
                {proofFile && (
                  <span className="mt-1 block text-xs text-emerald-700 dark:text-emerald-400">
                    Selected: {proofFile.name}
                  </span>
                )}
              </label>

              <label className="block">
                <span className={labelClass}>Collection Notes (Optional)</span>
                <textarea
                  rows={4}
                  value={operatorNotes}
                  onChange={(event) => setOperatorNotes(event.target.value)}
                  placeholder="Add collection observations or notes..."
                  className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  disabled={submitting}
                />
              </label>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/20 dark:text-amber-300">
                Final fee is calculated securely by the server using actual
                collected weights and the saved category prices. You cannot
                manually change the unit price or final fee.
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="gap-2 bg-emerald-600 hover:bg-emerald-700"
              >
                <CheckCircle2 className="size-4" />
                {submitting ? "Saving Collection..." : "Submit Collection Record"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {!canSchedule && !canCollect && (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800">
          <CardContent className="space-y-3 p-5">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <CheckCircle2 className="size-5 text-emerald-600" />
              Collection Workflow Status
            </div>

            <p className="text-sm text-slate-500">
              {request.status === "AWAITING_PAYMENT"
                ? "Collection has been recorded and the final fee is awaiting customer payment."
                : request.status === "PAID"
                  ? "Payment has been completed. Continue with the recycling workflow."
                  : request.status === "COMPLETED"
                    ? "This request has been completed."
                    : `No scheduling or collection action is available while the request is ${formatStatus(request.status)}.`}
            </p>

            {request.collectionDate && (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Collection date: {formatDate(request.collectionDate)}
              </p>
            )}

            {request.collectionProofImage && (
              <a
                href={request.collectionProofImage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
              >
                View collection proof image
              </a>
            )}

            {request.operatorNotes && (
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
                <p className="text-xs font-medium text-slate-500">
                  Operator Notes
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300">
                  {request.operatorNotes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {request.timeline?.length > 0 && (
        <Card className="border-slate-200 shadow-sm dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg">Request Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {request.timeline.map((item, index) => (
                <div key={`${item.status}-${item.createdAt}-${index}`} className="flex gap-3">
                  <div className="mt-1 size-2.5 shrink-0 rounded-full bg-emerald-500" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900 dark:text-white">
                      {formatStatus(item.status)}
                    </p>
                    {item.note && (
                      <p className="mt-1 text-sm text-slate-500">{item.note}</p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
