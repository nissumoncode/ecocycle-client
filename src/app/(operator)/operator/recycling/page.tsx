"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Loader2, Recycle, RefreshCw, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/data-display/status-badge";
import { EmptyState } from "@/components/data-display/empty-state";
import { Pagination } from "@/components/data-display/pagination";
import { recyclingService } from "@/features/recycling/services/recycling.service";
import { recyclingCenterService } from "@/features/recycling-centers/services/recycling-center.service";
import type { OperatorRecyclingRequest } from "@/features/recycling/types/recycling.types";
import type { RecyclingCenter } from "@/features/recycling-centers/types/recycling-center.types";
import { formatWeight } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

interface CategorySortDraft {
  recyclableWeight: string;
  nonRecyclableWeight: string;
  recyclingCenterId: string;
  notes: string;
}

export default function OperatorRecyclingPage() {
  const [queue, setQueue] = useState<OperatorRecyclingRequest[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [drafts, setDrafts] = useState<
    Record<string, Record<string, CategorySortDraft>>
  >({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"ALL" | "PAID" | "COMPLETED">("ALL");
  const [sort, setSort] = useState<
    "newest" | "oldest" | "request-asc" | "request-desc"
  >("newest");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const [result, activeCenters] = await Promise.all([
        recyclingService.getOperatorQueue({
          search: search.trim() || undefined,
          status: status === "ALL" ? undefined : status,
          sort,
          page,
          limit: 10,
        }),
        recyclingCenterService.getActiveCenters(),
      ]);
      const requests = result.items;
      setQueue(requests);
      setPagination(result.pagination);
      setCenters(activeCenters);

      const lastPage = Math.max(1, result.pagination.totalPages);
      if (page > lastPage) {
        setPage(lastPage);
      }

      const initialDrafts: Record<string, Record<string, CategorySortDraft>> =
        {};
      for (const req of requests) {
        const reqDraft: Record<string, CategorySortDraft> = {};
        for (const cat of req.categories) {
          const existing = req.recyclingRecords?.find(
            (r) => r.categoryId === cat.categoryId
          );
          const actual = cat.actualWeight ?? 0;
          reqDraft[cat.categoryId] = {
            recyclableWeight:
              existing != null ? String(existing.recyclableWeight) : String(actual),
            nonRecyclableWeight:
              existing != null ? String(existing.nonRecyclableWeight) : "0",
            recyclingCenterId: existing?.recyclingCenterId ?? "",
            notes: existing?.notes ?? "",
          };
        }
        initialDrafts[req._id] = reqDraft;
      }
      setDrafts(initialDrafts);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Unable to load recycling queue.")
      );
    } finally {
      setLoading(false);
    }
  }, [search, status, sort, page]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const updateDraft = (
    requestId: string,
    categoryId: string,
    patch: Partial<CategorySortDraft>
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [requestId]: {
        ...(prev[requestId] ?? {}),
        [categoryId]: {
          ...(prev[requestId]?.[categoryId] ?? {
            recyclableWeight: "0",
            nonRecyclableWeight: "0",
            recyclingCenterId: "",
            notes: "",
          }),
          ...patch,
        },
      },
    }));
  };

  const handleSave = async (req: OperatorRecyclingRequest) => {
    const categories = [];
    for (const cat of req.categories) {
      const d = drafts[req._id]?.[cat.categoryId];
      const actualValue = cat.actualWeight;
      const recyclableInput = d?.recyclableWeight?.trim() ?? "";
      const nonRecyclableInput = d?.nonRecyclableWeight?.trim() ?? "";

      if (
        typeof actualValue !== "number" ||
        !Number.isFinite(actualValue) ||
        actualValue <= 0 ||
        !recyclableInput ||
        !nonRecyclableInput
      ) {
        toast.error(`Enter valid weights for ${cat.categoryName}.`);
        return;
      }

      const actual = Number(actualValue.toFixed(2));
      const recyclableValue = Number(recyclableInput);
      const nonRecyclableValue = Number(nonRecyclableInput);

      if (
        !Number.isFinite(recyclableValue) ||
        !Number.isFinite(nonRecyclableValue)
      ) {
        toast.error(`Enter valid numeric weights for ${cat.categoryName}.`);
        return;
      }

      const recyclable = Number(recyclableValue.toFixed(2));
      const nonRecyclable = Number(nonRecyclableValue.toFixed(2));

      if (
        recyclable < 0 ||
        nonRecyclable < 0 ||
        recyclable > actual ||
        nonRecyclable > actual
      ) {
        toast.error(`Weights must be between 0 and ${actual} kg for ${cat.categoryName}.`);
        return;
      }

      if (Math.abs(recyclable + nonRecyclable - actual) > 0.01) {
        toast.error(
          `For ${cat.categoryName}, recyclable (${recyclable} kg) + non-recyclable (${nonRecyclable} kg) must equal actual weight (${actual} kg).`
        );
        return;
      }

      categories.push({
        categoryId: cat.categoryId,
        recyclableWeight: recyclable,
        nonRecyclableWeight: nonRecyclable,
        ...(d?.recyclingCenterId
          ? { recyclingCenterId: d.recyclingCenterId }
          : {}),
        ...(d?.notes.trim() ? { notes: d.notes.trim() } : {}),
      });
    }

    try {
      setSavingId(req._id);
      await recyclingService.saveRecords(req._id, { categories });
      toast.success(`Recycling records saved for ${req.requestNumber}.`);
      await load();
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Failed to save recycling records.")
      );
    } finally {
      setSavingId(null);
    }
  };

  const handleComplete = async (req: OperatorRecyclingRequest) => {
    try {
      setCompletingId(req._id);
      await recyclingService.completeRequest(req._id);
      toast.success(`${req.requestNumber} marked as COMPLETED!`);
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Cannot complete request yet."));
    } finally {
      setCompletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operator Workspace"
        title="Waste Sorting & Recycling"
        description="Sort verified paid collections into recyclable and non-recyclable weights (must equal actual collected weight)."
        actions={
          <Button variant="outline" onClick={() => void load()} disabled={loading}>
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      <Card className="rounded-2xl border-border shadow-sm">
        <CardContent className="flex flex-col gap-3 pt-6 md:flex-row">
          <div className="flex-1">
            <Label htmlFor="recycling-search" className="sr-only">
              Search recycling requests
            </Label>
            <Input
              id="recycling-search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search request number, customer or area..."
            />
          </div>

          <select
            aria-label="Filter recycling status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as typeof status);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="ALL">All statuses</option>
            <option value="PAID">Paid</option>
            <option value="COMPLETED">Completed</option>
          </select>

          <select
            aria-label="Sort recycling requests"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value as typeof sort);
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
          >
            <option value="newest">Recently updated</option>
            <option value="oldest">Oldest updated</option>
            <option value="request-asc">Request number A–Z</option>
            <option value="request-desc">Request number Z–A</option>
          </select>
        </CardContent>
      </Card>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <Skeleton key={i} className="h-64 w-full rounded-2xl" />
          ))}
        </div>
      ) : queue.length === 0 ? (
        <EmptyState
          icon={Recycle}
          title="No paid requests ready for sorting"
          description="Assigned requests appear here once the customer's payment has been verified by Stripe."
        />
      ) : (
        <div className="space-y-6">
          {queue.map((req) => {
            const processedCount =
              req.recyclingRecords?.filter((r) => r.status === "PROCESSED")
                .length ?? 0;
            const allProcessed = processedCount === req.categories.length;
            const isCompleted = req.status === "COMPLETED";

            return (
              <Card
                key={req._id}
                className="rounded-2xl border-border shadow-sm"
              >
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base">
                        {req.requestNumber}
                      </CardTitle>
                      <StatusBadge status={req.status} />
                      <StatusBadge
                        status={allProcessed ? "PROCESSED" : "PENDING"}
                        label={`${processedCount}/${req.categories.length} Sorted`}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Customer: {req.customerName} · Actual Total:{" "}
                      {formatWeight(req.actualWeight)}
                    </p>
                  </div>

                  {!isCompleted && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={savingId === req._id}
                        onClick={() => void handleSave(req)}
                      >
                        {savingId === req._id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Save className="size-4" />
                        )}
                        Save Sorting
                      </Button>
                      <Button
                        size="sm"
                        disabled={!allProcessed || completingId === req._id}
                        onClick={() => void handleComplete(req)}
                      >
                        {completingId === req._id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-4" />
                        )}
                        Mark Completed
                      </Button>
                    </div>
                  )}
                </CardHeader>

                <CardContent className="space-y-4">
                  {req.categories.map((cat) => {
                    const actual = cat.actualWeight ?? 0;
                    const rec = req.recyclingRecords?.find(
                      (r) => r.categoryId === cat.categoryId
                    );
                    const d = drafts[req._id]?.[cat.categoryId] ?? {
                      recyclableWeight: String(actual),
                      nonRecyclableWeight: "0",
                      recyclingCenterId: "",
                      notes: "",
                    };

                    return (
                      <div
                        key={cat.categoryId}
                        className="rounded-xl border border-border bg-muted/20 p-4"
                      >
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-bold text-heading">
                              {cat.categoryName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Actual Collected: {formatWeight(actual)}
                            </p>
                          </div>
                          <StatusBadge
                            status={rec?.status ?? "PENDING"}
                          />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="space-y-1">
                            <Label className="text-xs">Recyclable (kg)</Label>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              disabled={isCompleted}
                              value={d.recyclableWeight}
                              onChange={(e) => {
                                const val = e.target.value;
                                const num = Number(val);
                                const remaining =
                                  Number.isFinite(num) && num >= 0 && num <= actual
                                    ? Number((actual - num).toFixed(2))
                                    : d.nonRecyclableWeight;
                                updateDraft(req._id, cat.categoryId, {
                                  recyclableWeight: val,
                                  nonRecyclableWeight: String(remaining),
                                });
                              }}
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs">
                              Non-Recyclable (kg)
                            </Label>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              disabled={isCompleted}
                              value={d.nonRecyclableWeight}
                              onChange={(e) =>
                                updateDraft(req._id, cat.categoryId, {
                                  nonRecyclableWeight: e.target.value,
                                })
                              }
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs">
                              Recycling Center (opt.)
                            </Label>
                            <select
                              disabled={isCompleted}
                              value={d.recyclingCenterId}
                              onChange={(e) =>
                                updateDraft(req._id, cat.categoryId, {
                                  recyclingCenterId: e.target.value,
                                })
                              }
                              className="h-10 w-full rounded-xl border border-input bg-background px-3 text-xs outline-none focus:border-primary disabled:opacity-50"
                            >
                              <option value="">None / Unassigned</option>
                              {centers.map((center) => (
                                <option key={center._id} value={center._id}>
                                  {center.name} ({center.city})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs">Notes (opt.)</Label>
                            <Input
                              disabled={isCompleted}
                              value={d.notes}
                              placeholder="Sorting notes"
                              onChange={(e) =>
                                updateDraft(req._id, cat.categoryId, {
                                  notes: e.target.value,
                                })
                              }
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            );
          })}

          {pagination.total > 0 && (
            <div className="border-t border-border pt-4">
              <Pagination
                pagination={pagination}
                onPageChange={setPage}
                disabled={loading || savingId !== null || completingId !== null}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
