"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, Recycle, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/data-display/empty-state";
import { categoryService } from "@/features/categories/services/category.service";
import type { Category } from "@/features/categories/types/category.types";
import { formatCurrency } from "@/lib/formatters";

function WasteCategoriesContent() {
  const searchParams = useSearchParams();
  const initialCategoryId = searchParams.get("category");

  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Category | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await categoryService.getActiveCategories();
        if (!active) return;
        setCategories(data);
        if (initialCategoryId) {
          const match = data.find((c) => c._id === initialCategoryId);
          if (match) setSelected(match);
        }
      } catch {
        if (active) setError("Unable to load waste categories right now.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [initialCategoryId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q) ||
        c.examples?.some((e) => e.toLowerCase().includes(q))
    );
  }, [categories, search]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Waste Categories
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
            Accepted Waste Types &amp; Pricing
          </h1>
          <p className="text-sm leading-6 text-muted-foreground sm:text-base">
            Browse all active waste categories managed by EcoCycle. Prices are
            listed per kilogram in USD and locked onto your request at submission.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories or examples..."
            className="pl-10"
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-80 w-full rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={Recycle}
          title="Could not load categories"
          description={error}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Recycle}
          title="No waste categories found"
          description={
            search
              ? "Try a different search keyword."
              : "Active waste categories will appear here once published by an Admin."
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((category) => (
            <div
              key={category._id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="relative h-48 w-full overflow-hidden bg-muted">
                {category.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-primary/60">
                    <Recycle className="size-12" />
                  </div>
                )}
                <span className="absolute right-3 top-3 rounded-full bg-card/90 px-3 py-1 text-xs font-bold text-heading shadow-sm backdrop-blur-sm">
                  {formatCurrency(category.unitPrice)} / kg
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-lg font-bold text-heading">
                  {category.name}
                </h2>
                <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-muted-foreground">
                  {category.description ||
                    "Eligible for scheduled collection and responsible recycling."}
                </p>

                {category.examples?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {category.examples.slice(0, 4).map((example) => (
                      <span
                        key={example}
                        className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground"
                      >
                        {example}
                      </span>
                    ))}
                    {category.examples.length > 4 && (
                      <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                        +{category.examples.length - 4} more
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-6 flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 rounded-xl"
                    onClick={() => setSelected(category)}
                  >
                    View Details
                  </Button>
                  <Button asChild className="flex-1 rounded-xl">
                    <Link
                      href={`/dashboard/request-pickup?category=${encodeURIComponent(category._id)}`}
                    >
                      Request Pickup
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
        title={selected?.name}
        description={
          selected ? `Collection Rate: ${formatCurrency(selected.unitPrice)} per kg (USD)` : undefined
        }
        className="max-w-xl"
      >
        {selected && (
          <div className="space-y-5">
            {selected.imageUrl && (
              <div className="overflow-hidden rounded-xl border border-border bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selected.imageUrl}
                  alt={selected.name}
                  className="h-52 w-full object-cover"
                />
              </div>
            )}

            <p className="text-sm leading-6 text-muted-foreground">
              {selected.description ||
                "EcoCycle collects, weighs, and sorts this waste category for responsible recycling."}
            </p>

            {selected.examples?.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-heading">
                  Accepted Waste Examples
                </h3>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {selected.examples.map((example) => (
                    <li
                      key={example}
                      className="flex items-center gap-2 text-sm text-foreground"
                    >
                      <CheckCircle2 className="size-4 shrink-0 text-primary" />
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button variant="outline" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button asChild>
                <Link
                  href={`/dashboard/request-pickup?category=${encodeURIComponent(selected._id)}`}
                >
                  Request Pickup
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

export default function WasteCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-14 sm:px-6 lg:px-8">
          <Skeleton className="h-10 w-64" />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        </div>
      }
    >
      <WasteCategoriesContent />
    </Suspense>
  );
}
