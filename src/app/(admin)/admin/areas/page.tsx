﻿"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { StatusBadge } from "@/components/data-display/status-badge";
import { EmptyState } from "@/components/data-display/empty-state";
import { Pagination, type PaginationMeta } from "@/components/data-display/pagination";
import { areaService } from "@/features/areas/services/area.service";
import type { Area } from "@/features/areas/types/area.types";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function AdminAreasPage() {
  const [items, setItems] = useState<Area[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Area | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await areaService.getAdminAreas({
        page,
        limit: 15,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== "all" ? { status } : {}),
      });
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to load service areas."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCity("");
    setDescription("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (area: Area) => {
    setEditing(area);
    setName(area.name);
    setCity(area.city);
    setDescription(area.description ?? "");
    setIsActive(area.isActive);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        city: city.trim(),
        ...(description.trim() ? { description: description.trim() } : {}),
        isActive,
      };
      if (editing) {
        await areaService.updateArea(editing._id, payload);
        toast.success("Service area updated.");
      } else {
        await areaService.createArea(payload);
        toast.success("Service area created.");
      }
      setModalOpen(false);
      if (editing) {
        await load();
      } else {
        const filtersAlreadyReset = !search.trim() && status === "all" && page === 1;
        setSearch("");
        setStatus("all");
        setPage(1);
        if (filtersAlreadyReset) await load();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to save service area."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await areaService.deleteArea(deleteTarget._id);
      toast.success("Service area deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Cannot delete service area."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Manage Service Areas"
        description="Customers can only select active cities and areas when requesting waste pickups."
        actions={
          <Button onClick={openCreate} className="rounded-xl">
            <Plus className="size-4" />
            Add Service Area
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
              placeholder="Search area or city..."
              name="areaSearch"
              autoComplete="off"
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
              icon={MapPin}
              title="No service areas found"
              description="Add cities and neighborhoods where EcoCycle collects waste."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-4">Area</th>
                    <th className="py-3 pr-4">City</th>
                    <th className="py-3 pr-4">Usage</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((area) => (
                    <tr key={area._id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-heading">
                          {area.name}
                        </p>
                        {area.description && (
                          <p className="text-xs text-muted-foreground">
                            {area.description}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {area.city}
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {area.usageCount ?? 0} req
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          status={area.isActive ? "ACTIVE" : "INACTIVE"}
                        />
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(area)}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={(area.usageCount ?? 0) > 0}
                            onClick={() => setDeleteTarget(area)}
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
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={editing ? "Edit Service Area" : "Add Service Area"}
      >
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div className="space-y-2">
            <Label>Area Name *</Label>
            <Input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>City / District *</Label>
            <Input
              required
              minLength={2}
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-heading">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4 accent-primary"
            />
            Active
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="size-4 animate-spin" />}
              {editing ? "Save Changes" : "Create Area"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
        title="Delete Service Area"
        description={`Delete unused area "${deleteTarget?.name}, ${deleteTarget?.city}"?`}
        confirmLabel="Delete"
        variant="destructive"
        loading={deleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
