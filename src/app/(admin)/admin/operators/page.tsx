"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Eye,
  Loader2,
  Plus,
  Search,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { StatusBadge } from "@/components/data-display/status-badge";
import { EmptyState } from "@/components/data-display/empty-state";
import { Pagination, type PaginationMeta } from "@/components/data-display/pagination";
import { operatorService } from "@/features/operators/services/operator.service";
import type {
  OperatorDetail,
  OperatorItem,
} from "@/features/operators/types/operator.types";
import { formatDate, formatWeight } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function AdminOperatorsPage() {
  const [items, setItems] = useState<OperatorItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<"newest" | "oldest" | "name-asc" | "name-desc">("newest");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");

  const [detail, setDetail] = useState<OperatorDetail | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OperatorItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await operatorService.getOperators({
        page,
        limit: 12,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== "all" ? { status } : {}),
        sort,
      });
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to load operators."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status, sort]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setSaving(true);
      await operatorService.createOperator({
        name: name.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        password,
      });
      toast.success("Operator account created.");
      setCreateOpen(false);
      setName("");
      setEmail("");
      setPhoneNumber("");
      setPassword("");

      const filtersAlreadyReset = !search.trim() && status === "all" && page === 1;
      setSearch("");
      setStatus("all");
      setPage(1);
      if (filtersAlreadyReset) await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to create operator."));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (op: OperatorItem) => {
    try {
      await operatorService.updateOperator(op.id, {
        banned: op.isActive,
      });
      toast.success(
        op.isActive ? "Operator deactivated." : "Operator activated."
      );
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to update operator."));
    }
  };

  const openDetails = async (id: string) => {
    try {
      const data = await operatorService.getOperatorById(id);
      setDetail(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to load operator details."));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await operatorService.deleteOperator(deleteTarget.id);
      toast.success("Operator deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Cannot delete operator."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Manage Operators"
        description="Only Admins can create operator accounts. Deactivate operators with existing collection history instead of deleting."
        actions={
          <Button onClick={() => setCreateOpen(true)} className="rounded-xl">
            <Plus className="size-4" />
            Create Operator
          </Button>
        }
      />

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
              name="operatorSearch"
              autoComplete="off"
              placeholder="Search name, email or phone..."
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
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as typeof sort);
              setPage(1);
            }}
            aria-label="Sort operators"
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name-asc">Name A–Z</option>
            <option value="name-desc">Name Z–A</option>
          </select>
        </CardHeader>

        <CardContent className="space-y-5">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No operators found"
              description="Create your first collection operator to start assigning pickup requests."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-4">Operator</th>
                    <th className="py-3 pr-4">Phone</th>
                    <th className="py-3 pr-4">Assigned</th>
                    <th className="py-3 pr-4">Completed</th>
                    <th className="py-3 pr-4">Collected</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((op) => (
                    <tr key={op.id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-heading">{op.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {op.email}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {op.phoneNumber || "�"}
                      </td>
                      <td className="py-3 pr-4">{op.stats.totalAssigned}</td>
                      <td className="py-3 pr-4">{op.stats.completedCount}</td>
                      <td className="py-3 pr-4 font-medium">
                        {formatWeight(op.stats.totalWasteCollected)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          status={op.isActive ? "ACTIVE" : "INACTIVE"}
                        />
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void openDetails(op.id)}
                          >
                            <Eye className="size-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => void toggleActive(op)}
                            title={op.isActive ? "Deactivate" : "Activate"}
                          >
                            {op.isActive ? (
                              <UserX className="size-3.5" />
                            ) : (
                              <UserCheck className="size-3.5" />
                            )}
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={op.stats.totalAssigned > 0}
                            onClick={() => setDeleteTarget(op)}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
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

      <Dialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create Operator Account"
      >
        <form onSubmit={handleCreate} autoComplete="on" className="space-y-4">
          <div className="space-y-2">
            <Label>Full Name *</Label>
            <Input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Email Address *</Label>
            <Input
              name="email"
              autoComplete="email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Phone Number *</Label>
            <Input
              name="tel"
              autoComplete="tel"
              required
              pattern="\+?[0-9\s()-]{10,20}"
              title="Enter a valid phone number using 10 to 20 allowed characters."
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1 555 000 0000"
            />
          </div>
          <div className="space-y-2">
            <Label>Temporary Password * (min 8 chars)</Label>
            <Input
              name="new-password"
              autoComplete="new-password"
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              Create Operator
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={Boolean(detail)}
        onOpenChange={(o) => {
          if (!o) setDetail(null);
        }}
        title={detail?.name}
        description={detail?.email}
        className="max-w-xl"
      >
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Assigned", detail.stats.totalAssigned],
                ["Scheduled", detail.stats.scheduledCount],
                ["Completed", detail.stats.completedCount],
                ["Collected", formatWeight(detail.stats.totalWasteCollected)],
              ].map(([label, val]) => (
                <div
                  key={String(label)}
                  className="rounded-xl border border-border bg-muted/30 p-3 text-center"
                >
                  <p className="text-[11px] text-muted-foreground">{label}</p>
                  <p className="mt-1 font-bold text-heading">{val}</p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                Recent Assigned Requests
              </h3>
              {detail.assignedRequests.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No requests assigned yet.
                </p>
              ) : (
                <div className="max-h-60 space-y-2 overflow-y-auto">
                  {detail.assignedRequests.map((req) => (
                    <div
                      key={req._id}
                      className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-heading">
                          {req.requestNumber}
                        </p>
                        <p className="text-muted-foreground">
                          {req.areaName}, {req.city} �{" "}
                          {formatDate(req.preferredDate)}
                        </p>
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
        title="Delete Operator"
        description={`Delete unused operator account "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        variant="destructive"
        loading={deleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
