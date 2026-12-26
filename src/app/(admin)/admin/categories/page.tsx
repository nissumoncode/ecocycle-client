"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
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
import { categoryService } from "@/features/categories/services/category.service";
import type { Category } from "@/features/categories/types/category.types";
import { formatCurrency } from "@/lib/formatters";
import { getApiErrorMessage } from "@/services/api/api-error";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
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

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [examples, setExamples] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await categoryService.getAdminCategories({
        page,
        limit: 12,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== "all" ? { status } : {}),
        sort,
      });
      setItems(data.items);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Unable to load waste categories."));
    } finally {
      setLoading(false);
    }
  }, [page, search, sort, status]);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setUnitPrice("");
    setExamples("");
    setIsActive(true);
    setImageFile(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description ?? "");
    setUnitPrice(String(cat.unitPrice));
    setExamples((cat.examples ?? []).join(", "));
    setIsActive(cat.isActive);
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing && !imageFile) {
      toast.error("Please upload a category image.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name.trim());
    formData.append("description", description.trim());
    formData.append("unitPrice", unitPrice);
    formData.append("examples", examples);
    formData.append("isActive", String(isActive));
    if (imageFile) {
      formData.append("image", imageFile);
    }

    try {
      setSaving(true);
      if (editing) {
        await categoryService.updateCategory(editing._id, formData);
        toast.success("Waste category updated.");
      } else {
        await categoryService.createCategory(formData);
        toast.success("Waste category created.");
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
      toast.error(getApiErrorMessage(err, "Failed to save category."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await categoryService.deleteCategory(deleteTarget._id);
      toast.success("Category deleted.");
      setDeleteTarget(null);
      await load();
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Cannot delete category."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin Console"
        title="Manage Waste Categories"
        description="Categories power the public Services & Categories pages and customer pickup requests."
        actions={
          <Button onClick={openCreate} className="rounded-xl">
            <Plus className="size-4" />
            Add Category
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
              placeholder="Search category name or description..."
              name="categorySearch"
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
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value as "newest" | "oldest" | "name-asc" | "name-desc");
              setPage(1);
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary"
            aria-label="Sort waste categories"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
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
              icon={FolderKanban}
              title="No waste categories found"
              description="Add your first waste category with an image and USD per-kg price."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs uppercase text-muted-foreground">
                    <th className="py-3 pr-4">Category</th>
                    <th className="py-3 pr-4">Rate (USD/kg)</th>
                    <th className="py-3 pr-4">Examples</th>
                    <th className="py-3 pr-4">Usage</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {items.map((cat) => (
                    <tr key={cat._id} className="hover:bg-muted/30">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          {cat.imageUrl && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={cat.imageUrl}
                              alt={cat.name}
                              className="size-11 rounded-lg border border-border object-cover"
                            />
                          )}
                          <div>
                            <p className="font-semibold text-heading">
                              {cat.name}
                            </p>
                            <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">
                              {cat.description || "—"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-bold text-heading">
                        {formatCurrency(cat.unitPrice)}
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {cat.examples?.slice(0, 3).join(", ") || "—"}
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {cat.usageCount ?? 0} req
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge
                          status={cat.isActive ? "ACTIVE" : "INACTIVE"}
                        />
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openEdit(cat)}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={(cat.usageCount ?? 0) > 0}
                            title={
                              (cat.usageCount ?? 0) > 0
                                ? "Used by requests — deactivate instead"
                                : "Delete unused category"
                            }
                            onClick={() => setDeleteTarget(cat)}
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
        title={editing ? "Edit Waste Category" : "Add Waste Category"}
      >
        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
          <div className="space-y-2">
            <Label>Category Name *</Label>
            <Input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Plastic Waste"
            />
          </div>
          <div className="space-y-2">
            <Label>Price per kg (USD) *</Label>
            <Input
              required
              type="number"
              min="0"
              step="0.01"
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value)}
              placeholder="0.50"
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what belongs in this category..."
            />
          </div>
          <div className="space-y-2">
            <Label>Accepted Examples (comma-separated)</Label>
            <Input
              value={examples}
              onChange={(e) => setExamples(e.target.value)}
              placeholder="PET bottles, food containers, packaging film"
            />
          </div>
          <div className="space-y-2">
            <Label>
              Category Image {editing ? "(optional to replace)" : "*"}
            </Label>
            <Input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                  toast.error("Only JPEG, PNG, and WEBP images are allowed.");
                  e.target.value = "";
                  return;
                }
                if (file.size > 5 * 1024 * 1024) {
                  toast.error("Image must be 5 MB or smaller.");
                  e.target.value = "";
                  return;
                }
                setImageFile(file);
              }}
              required={!editing}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-heading">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="size-4 accent-primary"
            />
            Active (visible to customers for new pickup requests)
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
              {editing ? "Save Changes" : "Create Category"}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(o) => {
          if (!o) setDeleteTarget(null);
        }}
        title="Delete Waste Category"
        description={`Delete "${deleteTarget?.name}"? Only unused categories can be permanently deleted.`}
        confirmLabel="Delete"
        variant="destructive"
        loading={deleting}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
