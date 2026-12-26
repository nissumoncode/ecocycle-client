"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Leaf,
  MapPin,
  Recycle,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { categoryService } from "@/features/categories/services/category.service";
import { areaService } from "@/features/areas/services/area.service";
import type { Category } from "@/features/categories/types/category.types";
import type { Area } from "@/features/areas/types/area.types";
import { formatCurrency } from "@/lib/formatters";
import { ROUTES } from "@/constants/routes";

const whyChooseUs = [
  {
    icon: ShieldCheck,
    title: "Transparent USD Pricing",
    description:
      "Every waste category displays its exact price per kg upfront, and your final fee is calculated automatically from verified actual weight.",
  },
  {
    icon: Truck,
    title: "Scheduled Doorstep Pickups",
    description:
      "Pick a preferred date and time slot in your active service area. Assigned operators confirm your schedule and notify you every step of the way.",
  },
  {
    icon: Recycle,
    title: "Verified Sorting & Recycling",
    description:
      "After collection and payment, operators sort every kilogram into recyclable and non-recyclable waste so you see your real environmental impact.",
  },
  {
    icon: CreditCard,
    title: "Secure Stripe Checkout",
    description:
      "Pay only after your waste is weighed and collected. All transactions are processed securely via Stripe in USD with full payment history.",
  },
];

const howItWorksSteps = [
  {
    step: "01",
    icon: ClipboardCheck,
    title: "Submit Pickup Request",
    description:
      "Choose active waste categories, enter estimated weights, add your address and preferred slot.",
  },
  {
    step: "02",
    icon: Users,
    title: "Admin Approves & Assigns",
    description:
      "An administrator reviews your request and assigns an available collection operator.",
  },
  {
    step: "03",
    icon: Truck,
    title: "Operator Collects & Weighs",
    description:
      "The operator confirms the pickup time, collects your waste, and records verified actual weights.",
  },
  {
    step: "04",
    icon: CreditCard,
    title: "Customer Pays Final Fee",
    description:
      "Final USD fee is calculated from saved unit prices. Pay securely online with Stripe.",
  },
  {
    step: "05",
    icon: Recycle,
    title: "Waste Sorted & Recycled",
    description:
      "Operators sort recyclable vs non-recyclable waste and complete your request with a full summary.",
  },
];

const awarenessTips = [
  {
    title: "Rinse Plastics & Glass",
    text: "Clean containers prevent contamination of paper and cardboard batches during sorting.",
  },
  {
    title: "Keep E-Waste Separate",
    text: "Electronics contain recoverable metals and hazardous components that require specialized processing.",
  },
  {
    title: "Flatten Paper & Boxes",
    text: "Dry, flattened cardboard takes less transport space and improves recycling efficiency.",
  },
];

export default function HomePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const [cats, activeAreas] = await Promise.all([
          categoryService.getActiveCategories(),
          areaService.getActiveAreas(),
        ]);
        if (active) {
          setCategories(cats);
          setAreas(activeAreas);
        }
      } catch {
        // Keep page functional even if backend is offline
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  const uniqueCities = Array.from(new Set(areas.map((a) => a.city)));

  return (
    <div className="flex flex-col">
      {/* 1. Hero Section */}
      <section className="eco-hero-glow relative isolate min-h-[620px] overflow-hidden border-b border-border lg:min-h-[580px]">
        <div className="absolute inset-0 -z-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ecocycle-hero.jpg"
            alt="EcoCycle waste collection and recycling team"
            className="h-full w-full object-cover object-[65%_center]"
          />
        </div>

        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-background/90 via-background/75 to-background/45 lg:bg-gradient-to-r lg:from-background/85 lg:via-background/65 lg:to-background/5" />

        <div className="mx-auto flex min-h-[620px] w-full max-w-7xl flex-col justify-center px-4 pb-12 pt-28 sm:px-6 sm:pb-14 sm:pt-32 lg:min-h-[580px] lg:px-8 lg:pb-14 lg:pt-32">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary backdrop-blur-sm">
              <Sparkles className="size-3.5" />
              Smart Waste Collection &amp; Recycling Platform
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-heading sm:text-5xl lg:text-6xl">
              Turn Everyday Waste Into a{" "}
              <span className="text-primary">Cleaner Tomorrow</span>
            </h1>

            <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              EcoCycle connects households and businesses with verified collection
              operators for transparent, scheduled waste pickups, secure USD
              payments, and tracked recycling outcomes.
            </p>

            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12 rounded-full px-7 text-sm font-semibold shadow-lg shadow-primary/20">
                <Link href="/dashboard/request-pickup">
                  Request Waste Pickup
                  <ArrowRight className="size-4" />
                </Link>
              </Button>

              <Button asChild size="lg" variant="outline" className="h-12 rounded-full border-primary/50 bg-background/80 px-7 text-sm font-semibold backdrop-blur-sm">
                <Link href={ROUTES.SERVICES}>
                  Explore Services
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-3 pt-1 text-xs font-medium text-heading sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-primary" />
                Verified operators
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-primary" />
                Transparent USD/kg pricing
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-primary" />
                Stripe secure payments
              </span>
            </div>

            <div className="grid max-w-md grid-cols-2 gap-3 pt-1">
              <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/90 p-4 shadow-sm backdrop-blur-md">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Recycle className="size-6" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">Active Categories</p>
                  <p className="text-2xl font-extrabold leading-tight text-heading">
                    {loading ? "—" : categories.length}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/90 p-4 shadow-sm backdrop-blur-md">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MapPin className="size-6" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">Service Areas</p>
                  <p className="text-2xl font-extrabold leading-tight text-heading">
                    {loading ? "—" : areas.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 max-w-xl rounded-2xl border border-white/15 bg-emerald-950/90 p-5 text-white shadow-2xl backdrop-blur-md sm:p-6 lg:absolute lg:bottom-8 lg:right-8 lg:mt-0 lg:max-w-[620px]">
            <div className="flex items-center gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-emerald-300">
                <Recycle className="size-7" />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-bold leading-tight sm:text-xl">
                  From Doorstep Pickup to Verified Recycling
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-emerald-50/90 sm:text-sm">
                  Follow every status transition live—from request submission to final recycling weight breakdown.
                </p>
              </div>
              <div className="hidden shrink-0 border-l border-white/30 pl-4 sm:block">
                <span className="flex items-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-emerald-900">
                  <CheckCircle2 className="size-5 text-primary" />
                  End-to-End Tracked
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dynamic Waste Categories */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Waste Categories
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-heading">
              What We Collect &amp; Recycle
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
              Loaded directly from our active EcoCycle catalog with transparent
              per-kilogram pricing in USD.
            </p>
          </div>
          <Button asChild variant="outline" className="self-start rounded-xl">
            <Link href={ROUTES.CATEGORIES}>
              View All Categories
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>

        {loading ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
                <Skeleton className="h-44 w-full rounded-none" />
                <div className="space-y-3 p-5">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-muted/20 p-12 text-center">
            <Recycle className="mx-auto size-10 text-primary/70" />
            <p className="mt-3 text-sm font-medium text-heading">
              Active waste categories will appear here once published by an Admin.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.slice(0, 6).map((category) => (
              <div
                key={category._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="relative h-44 w-full overflow-hidden bg-muted">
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

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-lg font-bold text-heading">
                    {category.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-sm leading-6 text-muted-foreground">
                    {category.description ||
                      "Responsible collection, sorting, and recycling processing."}
                  </p>
                  <div className="mt-5 flex items-center justify-between gap-2">
                    <Button asChild size="sm" variant="outline" className="rounded-xl">
                      <Link href={`${ROUTES.CATEGORIES}?category=${encodeURIComponent(category._id)}`}>
                        Learn More
                      </Link>
                    </Button>
                    <Button asChild size="sm" className="rounded-xl">
                      <Link href={`/dashboard/request-pickup?category=${encodeURIComponent(category._id)}`}>
                        Request Pickup
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Why Choose Us */}
      <section className="border-y border-border bg-muted/30 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Why Choose EcoCycle
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-heading">
              Built for Transparency, Speed &amp; Sustainability
            </h2>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseUs.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-card p-6 shadow-xs"
                >
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-4 text-base font-bold text-heading">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. How It Works (5 steps) */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            How It Works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-heading">
            Simple 5-Step Collection Workflow
          </h2>
          <p className="mt-3 text-sm text-muted-foreground sm:text-base">
            Every pickup follows a clear, auditable lifecycle from submission to
            recycling completion.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {howItWorksSteps.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="relative flex flex-col rounded-2xl border border-border bg-card p-5 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-mono text-xs font-bold text-muted-foreground">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-bold text-heading">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Recycling Awareness */}
      <section className="border-y border-border bg-secondary/50 py-16 dark:bg-card/40 sm:py-20">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Leaf className="size-3.5" />
              Recycling Awareness
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-heading">
              Better Sorting Starts at Home
            </h2>
            <p className="text-sm leading-7 text-muted-foreground sm:text-base">
              Properly separated waste increases recovery rates, reduces landfill
              emissions, and keeps our neighborhoods healthier. Prepare your items
              before pickup so our operators can maximize recyclable output.
            </p>
          </div>

          <div className="grid gap-4">
            {awarenessTips.map((tip) => (
              <div
                key={tip.title}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs"
              >
                <h3 className="text-sm font-bold text-heading">{tip.title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {tip.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Active Service Areas Coverage (Additional Section 1) */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Coverage
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-heading">
              Active Service Areas
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Currently serving {uniqueCities.length || "multiple"} cities with
              scheduled pickups managed by our operations team.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          {loading ? (
            [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-10 w-36 rounded-full" />)
          ) : areas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Service areas are configured by Admin and will appear here automatically.
            </p>
          ) : (
            areas.slice(0, 14).map((area) => (
              <span
                key={area._id}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-heading shadow-xs"
              >
                <MapPin className="size-3.5 text-primary" />
                {area.name}, {area.city}
              </span>
            ))
          )}
        </div>
      </section>

      {/* 7. Bottom Call-To-Action (Additional Section 2) */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 to-green-800 px-6 py-14 text-center text-white shadow-xl sm:px-12">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-white/15">
            <CalendarCheck className="size-6" />
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to Schedule Your Next Pickup?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-emerald-50/90 sm:text-base">
            Create a free customer account in seconds, request a pickup for any
            active waste category, and track your recycling impact in real time.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="h-12 rounded-xl bg-white px-6 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              <Link href={ROUTES.REGISTER}>Create Free Account</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-12 rounded-xl border-white/30 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10"
            >
              <Link href={ROUTES.CONTACT}>Contact Our Team</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
