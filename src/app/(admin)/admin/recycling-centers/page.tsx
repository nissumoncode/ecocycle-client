﻿"use client";

import { useCallback, useEffect, useState } from "react";
import { Building2, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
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
import { recyclingCenterService } from "@/features/recycling-centers/services/recycling-center.service";
import type { RecyclingCenter } from "@/features/recycling-centers/types/recycling-center.types";
import { formatWeight } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function AdminRecyclingCentersPage() {
  const [items, setItems] = useState<RecyclingCenter[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RecyclingCenter | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<RecyclingCenter | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [isActive, setIsActive] = useState(true);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await recyclingCenterService.getAdminCenters({
        page,
        limit: 12,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== "all" ? { status } : {}),
      });
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(
        getApiErrorMessage(err, "Unable to load recycling centers.")
      );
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
    setAddress("");
    setCity("");
    setPhone("");
    setEmail("");
    setNotes("");
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (center: RecyclingCenter) => {
    setEditing(center);
    setName(center.name);
    setAddress(center.address);
    setCity(center.city);
    setPhone(center.phone ?? "");
    setEmail(center.email ?? "");
    setNotes(center.notes ?? "");
    setIsActive(center.isActive);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        address: address.trim(),
        city: city.trim(),
        ...(phone.trim() ? { phone: phone.trim() } : {}),
        ...(email.trim() ? { email: email.trim() } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
        isActive,
      };
      if (editing) {
        await recyclingCenterService.updateCenter(editing._id, payload);
        toast.success("Recycling center updated.");
      } else {
        await recyclingCenterService.createCenter(payload);
        toast.success("Recycling center created.");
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
      toast.error(getApiErrorMessage(err, "Failed to save recycling center."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await recyclingCenterService.deleteCenter(deleteTarget._id);
      toast.success("Recycling center deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Cannot delete recycling center."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Manage Recycling Centers"
        description="Active centers can be selected by operators during waste sorting and recycling."
        actions={
          <Button onClick={openCreate} className="rounded-xl">
            <Plus className="size-4" />
            Add Center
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
              placeholder="Search center name, city or address..."
              name="recyclingCenterSearch"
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
              icon={Building2}
              title="No recycling centers found"
              description="Add recycling facilities for operators to route sorted materials."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-4">Center</th>
                    <th className="py-3 pr-4">City</th>
                    <th className="py-3 pr-4">Contact</th>
                    <th className="py-3 pr-4">Recycled</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((center) => (
                    <tr key={center._id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-heading">
                          {center.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {center.address}
                        </p>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {center.city}
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        <p>{center.phone || "—"}</p>
                        <p>{center.email || ""}</p>
                      </td>
                      <td className="py-3 pr-4 font-medium">
                        {formatWeight(center.totalRecycled ?? 0)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          status={center.isActive ? "ACTIVE" : "INACTIVE"}
                        />
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(center)}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={(center.usageCount ?? 0) > 0}
                            onClick={() => setDeleteTarget(center)}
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
        title={editing ? "Edit Recycling Center" : "Add Recycling Center"}
      >
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div className="space-y-2">
            <Label>Center Name *</Label>
            <Input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>City *</Label>
              <Input
                required
                minLength={2}
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Address *</Label>
            <Input
              required
              minLength={4}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Notes</Label>
            <Textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
              {editing ? "Save Changes" : "Create Center"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
        title="Delete Recycling Center"
        description={`Delete unused recycling center "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        variant="destructive"
        loading={deleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
