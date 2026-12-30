"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  Package,
  Recycle,
  Send,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { categoryService } from "@/features/categories/services/category.service";
import { areaService } from "@/features/areas/services/area.service";
import { requestService } from "@/features/requests/services/request.service";
import type { Category } from "@/features/categories/types/category.types";
import type { Area } from "@/features/areas/types/area.types";
import type { CollectionRequest } from "@/features/requests/types/request.types";
import { formatCurrency, formatWeight } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

interface CategoryDraft {
  estimatedWeight: string;
  description: string;
  imageUrl: string;
  uploading: boolean;
}

const timeSlots = [
  "08:00 AM - 10:00 AM",
  "10:00 AM - 12:00 PM",
  "12:00 PM - 02:00 PM",
  "02:00 PM - 04:00 PM",
  "04:00 PM - 06:00 PM",
];

const steps = [
  "Categories",
  "Weights & Details",
  "Pickup Info",
  "Review",
  "Confirmed",
];

function RequestPickupContent() {
  const searchParams = useSearchParams();
  const preselectedCategoryId = searchParams.get("category");

  const [step, setStep] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, CategoryDraft>>({});

  const [pickupAddress, setPickupAddress] = useState("");
  const [city, setCity] = useState("");
  const [areaId, setAreaId] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [timeSlot, setTimeSlot] = useState(timeSlots[0]!);
  const [instructions, setInstructions] = useState("");

  const [createdRequest, setCreatedRequest] =
    useState<CollectionRequest | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [cats, activeAreas] = await Promise.all([
          categoryService.getActiveCategories(),
          areaService.getActiveAreas(),
        ]);
        if (!active) return;
        setCategories(cats);
        setAreas(activeAreas);

        if (
          preselectedCategoryId &&
          cats.some((c) => c._id === preselectedCategoryId)
        ) {
          setSelectedIds([preselectedCategoryId]);
          setDrafts({
            [preselectedCategoryId]: {
              estimatedWeight: "5",
              description: "",
              imageUrl: "",
              uploading: false,
            },
          });
        }
      } catch (err) {
        toast.error(
          getApiErrorMessage(err, "Unable to load categories or service areas.")
        );
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [preselectedCategoryId]);

  const cities = useMemo(
    () => Array.from(new Set(areas.map((a) => a.city))).sort(),
    [areas]
  );

  const areasForCity = useMemo(
    () => areas.filter((a) => !city || a.city === city),
    [areas, city]
  );

  const selectedCategories = useMemo(
    () => categories.filter((c) => selectedIds.includes(c._id)),
    [categories, selectedIds]
  );

  const estimatedTotal = useMemo(
    () =>
      selectedCategories.reduce((sum, cat) => {
        const w = Number(drafts[cat._id]?.estimatedWeight ?? 0);
        return sum + (Number.isFinite(w) && w > 0 ? w * cat.unitPrice : 0);
      }, 0),
    [selectedCategories, drafts]
  );

  const toggleCategory = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      setDrafts((d) => ({
        ...d,
        [id]: d[id] ?? {
          estimatedWeight: "5",
          description: "",
          imageUrl: "",
          uploading: false,
        },
      }));
      return [...prev, id];
    });
  };

  const updateDraft = (id: string, patch: Partial<CategoryDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        estimatedWeight: prev[id]?.estimatedWeight ?? "5",
        description: prev[id]?.description ?? "",
        imageUrl: prev[id]?.imageUrl ?? "",
        uploading: prev[id]?.uploading ?? false,
        ...patch,
      },
    }));
  };

  const handleWasteImageUpload = async (id: string, file?: File) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPEG, PNG, and WEBP images are allowed.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    try {
      updateDraft(id, { uploading: true });
      const uploaded = await requestService.uploadWasteImage(file);
      updateDraft(id, { imageUrl: uploaded.url, uploading: false });
      toast.success("Waste image uploaded.");
    } catch (err) {
      updateDraft(id, { uploading: false });
      toast.error(getApiErrorMessage(err, "Failed to upload waste image."));
    }
  };

  const goNext = () => {
    if (step === 0) {
      if (selectedIds.length === 0) {
        toast.error("Please select at least one waste category.");
        return;
      }
    }
    if (step === 1) {
      for (const cat of selectedCategories) {
        const w = Number(drafts[cat._id]?.estimatedWeight);
        if (!Number.isFinite(w) || w <= 0 || w > 100000) {
          toast.error(`Please enter a valid positive weight for ${cat.name}.`);
          return;
        }
                if ((drafts[cat._id]?.description?.length ?? 0) > 1000) {
          toast.error(`Description for ${cat.name} cannot exceed 1000 characters.`);
          return;
        }
        if (drafts[cat._id]?.uploading) {
          toast.error("Please wait for image uploads to finish.");
          return;
        }
      }
    }
    if (step === 2) {
      if (pickupAddress.trim().length < 5 || pickupAddress.trim().length > 500) {
        toast.error("Please enter a complete pickup address.");
        return;
      }
      if (!city || !areaId) {
        toast.error("Please select an active city and service area.");
        return;
      }
            if (instructions.trim().length > 1000) {
        toast.error("Pickup instructions cannot exceed 1000 characters.");
        return;
      }
      if (!preferredDate) {
        toast.error("Please choose a preferred pickup date.");
        return;
      }
      const chosen = new Date(`${preferredDate}T23:59:59`);
      if (chosen.getTime() < Date.now()) {
        toast.error("Preferred pickup date cannot be in the past.");
        return;
      }
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const result = await requestService.createRequest({
        categories: selectedCategories.map((cat) => {
          const d = drafts[cat._id]!;
          return {
            categoryId: cat._id,
            estimatedWeight: Number(d.estimatedWeight),
            ...(d.description.trim()
              ? { description: d.description.trim() }
              : {}),
            ...(d.imageUrl ? { imageUrl: d.imageUrl } : {}),
          };
        }),
        pickupAddress: pickupAddress.trim(),
        city,
        areaId,
        preferredDate: new Date(`${preferredDate}T12:00:00`).toISOString(),
        timeSlot,
        ...(instructions.trim() ? { instructions: instructions.trim() } : {}),
      });
      setCreatedRequest(result);
      setStep(4);
      toast.success("Collection request submitted successfully!");
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Unable to submit your collection request.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const selectedArea = areas.find((a) => a._id === areaId);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        eyebrow="Customer Portal"
        title="Request Waste Pickup"
        description="Follow the steps below to schedule a doorstep waste collection."
      />

      {/* Step Indicator */}
      <div className="grid grid-cols-5 gap-2">
        {steps.map((label, idx) => {
          const done = idx < step;
          const active = idx === step;
          return (
            <div key={label} className="space-y-1.5 text-center">
              <div
                className={`mx-auto flex size-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                  done
                    ? "bg-primary text-primary-foreground"
                    : active
                      ? "border-2 border-primary bg-primary/10 text-primary"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {done ? <Check className="size-4" /> : idx + 1}
              </div>
              <p
                className={`hidden text-[11px] font-medium sm:block ${
                  active ? "text-heading" : "text-muted-foreground"
                }`}
              >
                {label}
              </p>
            </div>
          );
        })}
      </div>

      {loading ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : (
        <Card className="rounded-2xl border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">{steps[step]}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Step 0: Select Categories */}
            {step === 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {categories.length === 0 ? (
                  <p className="col-span-full py-10 text-center text-sm text-muted-foreground">
                    No active waste categories are available right now.
                  </p>
                ) : (
                  categories.map((cat) => {
                    const selected = selectedIds.includes(cat._id);
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => toggleCategory(cat._id)}
                        className={`flex items-start gap-4 rounded-2xl border p-4 text-left transition-all ${
                          selected
                            ? "border-primary bg-primary/15 ring-2 ring-primary/40 dark:border-primary dark:bg-primary/30 dark:ring-primary/60"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-muted">
                          {cat.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={cat.imageUrl}
                              alt={cat.name}
                              className="size-full object-cover"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-primary">
                              <Recycle className="size-6" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-bold text-heading">{cat.name}</p>
                            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-semibold text-secondary-foreground">
                              {formatCurrency(cat.unitPrice)}/kg
                            </span>
                          </div>
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {cat.description || "Eligible for scheduled pickup."}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            )}

            {/* Step 1: Weights & Details */}
            {step === 1 && (
              <div className="space-y-5">
                {selectedCategories.map((cat) => {
                  const d = drafts[cat._id] ?? {
                    estimatedWeight: "5",
                    description: "",
                    imageUrl: "",
                    uploading: false,
                  };
                  const estFee =
                    (Number(d.estimatedWeight) || 0) * cat.unitPrice;
                  return (
                    <div
                      key={cat._id}
                      className="space-y-4 rounded-2xl border border-border bg-muted/20 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Package className="size-4 text-primary" />
                          <h3 className="font-bold text-heading">{cat.name}</h3>
                        </div>
                        <span className="text-xs font-semibold text-primary">
                          Est. {formatCurrency(estFee)} (
                          {formatCurrency(cat.unitPrice)}/kg)
                        </span>
                      </div>

                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label>Estimated Weight (kg) *</Label>
                          <Input
                            type="number"
                            min="0.1"
                            max="100000"
                            step="0.1"
                            value={d.estimatedWeight}
                            onChange={(e) =>
                              updateDraft(cat._id, {
                                estimatedWeight: e.target.value,
                              })
                            }
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Waste Image (optional)</Label>
                          <div className="flex items-center gap-3">
                            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-input bg-background px-3 text-xs font-medium text-heading hover:bg-muted">
                              {d.uploading ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <ImagePlus className="size-4" />
                              )}
                              {d.uploading
                                ? "Uploading..."
                                : d.imageUrl
                                  ? "Replace Image"
                                  : "Upload Photo"}
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                disabled={d.uploading}
                                onChange={(e) =>
                                  void handleWasteImageUpload(
                                    cat._id,
                                    e.target.files?.[0]
                                  )
                                }
                              />
                            </label>
                            {d.imageUrl && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={d.imageUrl}
                                alt={cat.name}
                                className="size-10 rounded-lg border border-border object-cover"
                              />
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Description / Notes (optional)</Label>
                        <Textarea
                          rows={2}
                          placeholder="e.g., clean plastic bottles in two bags"
                          maxLength={1000}
                          value={d.description}
                          onChange={(e) =>
                            updateDraft(cat._id, {
                              description: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Step 2: Pickup Info */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="pickup-city">City *</Label>
                    <select
                      id="pickup-city"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setAreaId("");
                      }}
                      className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                    >
                      <option value="">Select city</option>
                      {cities.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pickup-area">Service Area *</Label>
                    <select
                      id="pickup-area"
                      value={areaId}
                      onChange={(e) => setAreaId(e.target.value)}
                      disabled={!city}
                      className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:opacity-50"
                    >
                      <option value="">Select area</option>
                      {areasForCity.map((area) => (
                        <option key={area._id} value={area._id}>
                          {area.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pickup-address">Pickup Address *</Label>
                  <Input
                    id="pickup-address"
                    maxLength={500}
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    placeholder="Street, house/building number, apartment"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="preferred-date">Preferred Date *</Label>
                    <Input
                      id="preferred-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="time-slot">Preferred Time Slot *</Label>
                    <select
                      id="time-slot"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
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
                  <Label htmlFor="instructions">
                    Pickup Instructions (optional)
                  </Label>
                  <Textarea
                    id="instructions"
                    maxLength={1000}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Gate code, landmark, or instructions for the operator"
                  />
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div className="space-y-6">
                <div className="space-y-3 rounded-2xl border border-border bg-muted/20 p-5">
                  <h3 className="text-sm font-bold text-heading">
                    Selected Waste Categories
                  </h3>
                  <div className="divide-y divide-border">
                    {selectedCategories.map((cat) => {
                      const w = Number(drafts[cat._id]?.estimatedWeight ?? 0);
                      return (
                        <div
                          key={cat._id}
                          className="flex items-center justify-between py-2.5 text-sm"
                        >
                          <div>
                            <p className="font-medium text-heading">
                              {cat.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {formatWeight(w)} Ã— {formatCurrency(cat.unitPrice)}/kg
                            </p>
                          </div>
                          <p className="font-bold text-heading">
                            {formatCurrency(w * cat.unitPrice)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <span className="text-sm font-semibold text-heading">
                      Estimated Total (USD)
                    </span>
                    <span className="text-xl font-extrabold text-primary">
                      {formatCurrency(estimatedTotal)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Final fee will be calculated strictly from verified actual
                    weight after collection.
                  </p>
                </div>

                <div className="rounded-2xl border border-border p-5 text-sm">
                  <p className="flex items-center gap-2 font-bold text-heading">
                    <MapPin className="size-4 text-primary" />
                    Pickup Schedule &amp; Location
                  </p>
                  <p className="mt-2 text-muted-foreground">
                    {pickupAddress}, {selectedArea?.name}, {city}
                  </p>
                  <p className="mt-1 text-muted-foreground">
                    {preferredDate} Â· {timeSlot}
                  </p>
                  {instructions && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Note: {instructions}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Step 4: Confirmed */}
            {step === 4 && createdRequest && (
              <div className="flex flex-col items-center py-6 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="size-9" />
                </span>
                <h2 className="mt-4 text-2xl font-bold text-heading">
                  Pickup Request Submitted!
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Request Number:{" "}
                  <span className="font-mono font-bold text-heading">
                    {createdRequest.requestNumber}
                  </span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Estimated Fee:{" "}
                  <span className="font-bold text-primary">
                    {formatCurrency(createdRequest.estimatedTotalFee)}
                  </span>
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button asChild className="rounded-xl">
                    <Link
                      href={`/dashboard/requests/${encodeURIComponent(createdRequest._id)}`}
                    >
                      View Request Details
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-xl">
                    <Link href="/dashboard/requests">My Requests</Link>
                  </Button>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            {step < 4 && (
              <div className="flex items-center justify-between border-t border-border pt-5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  disabled={step === 0 || submitting}
                >
                  <ArrowLeft className="size-4" />
                  Back
                </Button>

                {step < 3 ? (
                  <Button type="button" onClick={goNext}>
                    Continue
                    <ArrowRight className="size-4" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    disabled={submitting}
                    onClick={() => void handleSubmit()}
                  >
                    {submitting ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Send className="size-4" />
                    )}
                    {submitting ? "Submitting..." : "Submit Request"}
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function RequestPickupPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
      <RequestPickupContent />
    </Suspense>
  );
}


