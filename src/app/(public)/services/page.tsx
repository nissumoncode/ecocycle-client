"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Recycle, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/data-display/empty-state";
import { categoryService } from "@/features/categories/services/category.service";
import type { Category } from "@/features/categories/types/category.types";
import { formatCurrency } from "@/lib/formatters";
import { ROUTES } from "@/constants/routes";

export default function ServicesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const data = await categoryService.getActiveCategories();
        if (active) setCategories(data);
      } catch {
        if (active) setError("Unable to load available collection services.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Our Services
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight text-heading sm:text-4xl">
            Scheduled Waste Collection Services
          </h1>
          <p className="text-sm leading-6 text-muted-foreground sm:text-base">
            All collection services are powered directly by active Admin-managed
            waste categories with transparent USD per-kilogram pricing.
          </p>
        </div>

        <Button asChild className="self-start rounded-xl">
          <Link href="/dashboard/request-pickup">
            <Truck className="size-4" />
            Request Pickup
          </Link>
        </Button>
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
          title="Could not load services"
          description={error}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Recycle}
          title="No active collection services yet"
          description="Active waste categories added by an administrator will appear here as available pickup services."
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div className="relative h-48 w-full bg-muted">
                {category.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={category.imageUrl}
                    alt={category.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-primary/60">
                    <Recycle className="size-12" />
                  </div>
                )}
                <span className="absolute bottom-3 left-3 rounded-full bg-card/90 px-3 py-1 text-xs font-bold text-heading shadow-sm backdrop-blur-sm">
                  {formatCurrency(category.unitPrice)} / kg
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <h2 className="text-lg font-bold text-heading">
                  {category.name} Collection
                </h2>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                  {category.description ||
                    "Doorstep pickup, verified weighing, and responsible sorting for this waste category."}
                </p>

                {category.examples?.length > 0 && (
                  <div className="mt-4 space-y-1.5">
                    {category.examples.slice(0, 3).map((ex) => (
                      <div
                        key={ex}
                        className="flex items-center gap-2 text-xs text-muted-foreground"
                      >
                        <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                        <span>{ex}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex items-center gap-2">
                  <Button asChild className="flex-1 rounded-xl">
                    <Link
                      href={`/dashboard/request-pickup?category=${encodeURIComponent(category._id)}`}
                    >
                      Request Pickup
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="rounded-xl">
                    <Link
                      href={`${ROUTES.CATEGORIES}?category=${encodeURIComponent(category._id)}`}
                    >
                      Details
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
