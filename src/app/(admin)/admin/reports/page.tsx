"use client";

import { useCallback, useEffect, useState } from "react";
import { FileBarChart, Printer, RefreshCw } from "lucide-react";
import { dashboardService } from "@/features/dashboard/services/dashboard.service";
import type { AdminDashboardData } from "@/features/dashboard/types/dashboard.types";

function number(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(value ?? 0);
}

function currency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value ?? 0);
}

function weight(value: number): string {
  return `${number(value)} kg`;
}

function readableStatus(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function ReportSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-heading">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function EmptyRows({ colSpan }: { colSpan: number }) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        className="px-4 py-8 text-center text-sm text-muted-foreground"
      >
        No report data available.
      </td>
    </tr>
  );
}

export default function AdminReportsPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReport = useCallback(async () => {
    try {
      const result = await dashboardService.getAdminDashboard();
      setData(result);
    } catch {
      setError("Unable to load reports. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const fetchInitialReport = async () => {
      try {
        const result = await dashboardService.getAdminDashboard();

        if (active) {
          setData(result);
        }
      } catch {
        if (active) {
          setError("Unable to load reports. Please try again.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchInitialReport();

    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats;

  const summary = [
    { label: "Total Customers", value: number(stats?.totalCustomers ?? 0) },
    { label: "Total Operators", value: number(stats?.totalOperators ?? 0) },
    { label: "Total Requests", value: number(stats?.totalRequests ?? 0) },
    { label: "Completed Requests", value: number(stats?.completedRequests ?? 0) },
    { label: "Waste Collected", value: weight(stats?.totalWasteCollected ?? 0) },
    { label: "Recycled Waste", value: weight(stats?.totalRecycledWaste ?? 0) },
    { label: "Non-Recycled Waste", value: weight(stats?.totalNonRecycledWaste ?? 0) },
    { label: "Total Revenue", value: currency(stats?.totalRevenue ?? 0) },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <FileBarChart className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold text-heading">Platform Reports</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Collection, revenue, waste and operational performance reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setLoading(true); setError(""); void loadReport(); }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium text-heading transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            disabled={!data || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {error}
          <button
            type="button"
            onClick={() => { setLoading(true); setError(""); void loadReport(); }}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-xl border border-border bg-muted/60"
            />
          ))}
          <div className="col-span-full rounded-xl border border-border p-6">
            <div className="h-5 w-48 animate-pulse rounded bg-muted" />
            <div className="mt-5 h-32 animate-pulse rounded bg-muted/60" />
          </div>
        </div>
      ) : data ? (
        <>
          <div className="hidden border-b border-border pb-4 print:block">
            <h1 className="text-2xl font-bold">EcoCycle Platform Reports</h1>
            <p className="text-sm text-muted-foreground">
              Generated from current platform dashboard analytics.
            </p>
          </div>

          <section>
            <h2 className="mb-3 text-lg font-semibold text-heading">
              Platform Summary
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {summary.map((item) => (
                <article
                  key={item.label}
                  className="rounded-xl border border-border bg-card p-5 shadow-sm"
                >
                  <p className="text-sm text-muted-foreground">{item.label}</p>
                  <p className="mt-2 break-words text-2xl font-bold text-heading">
                    {item.value}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <ReportSection
            title="Monthly Collection Report"
            description="Monthly request volume and collected waste weight."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Month</th>
                    <th className="px-4 py-3 font-medium">Requests</th>
                    <th className="px-4 py-3 font-medium">Collected Weight</th>
                  </tr>
                </thead>
                <tbody>
                  {data.monthlyCollections.length ? (
                    data.monthlyCollections.map((item, index) => (
                      <tr key={`${item.month}-${index}`} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-medium text-heading">{item.month}</td>
                        <td className="px-4 py-3">{number(item.requests)}</td>
                        <td className="px-4 py-3">{weight(item.collectedWeight)}</td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRows colSpan={3} />
                  )}
                </tbody>
              </table>
            </div>
          </ReportSection>

          <ReportSection
            title="Monthly Revenue Report"
            description="Revenue and successful transaction counts by month, in USD."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Month</th>
                    <th className="px-4 py-3 font-medium">Transactions</th>
                    <th className="px-4 py-3 font-medium">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {data.monthlyRevenue.length ? (
                    data.monthlyRevenue.map((item, index) => (
                      <tr key={`${item.month}-${index}`} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-medium text-heading">{item.month}</td>
                        <td className="px-4 py-3">{number(item.transactions)}</td>
                        <td className="px-4 py-3 font-medium">{currency(item.revenue)}</td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRows colSpan={3} />
                  )}
                </tbody>
              </table>
            </div>
          </ReportSection>

          <ReportSection
            title="Waste Category Report"
            description="Collected weight and request count for each waste category."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Requests</th>
                    <th className="px-4 py-3 font-medium">Collected Weight</th>
                    <th className="px-4 py-3 font-medium">Estimated Weight</th>
                  </tr>
                </thead>
                <tbody>
                  {data.categoryDistribution.length ? (
                    data.categoryDistribution.map((item, index) => (
                      <tr key={`${item.category}-${index}`} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-medium text-heading">{item.category}</td>
                        <td className="px-4 py-3">{number(item.requests)}</td>
                        <td className="px-4 py-3">{weight(item.collectedWeight)}</td>
                        <td className="px-4 py-3">{weight(item.estimatedWeight)}</td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRows colSpan={4} />
                  )}
                </tbody>
              </table>
            </div>
          </ReportSection>

          <div className="grid gap-6 xl:grid-cols-2">
            <ReportSection
              title="Request Status Report"
              description="Distribution of collection requests by current status."
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Requests</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.statusDistribution.length ? (
                      data.statusDistribution.map((item, index) => (
                        <tr key={`${item.status}-${index}`} className="border-b border-border last:border-0">
                          <td className="px-4 py-3 font-medium text-heading">{readableStatus(item.status)}</td>
                          <td className="px-4 py-3 text-right">{number(item.count)}</td>
                        </tr>
                      ))
                    ) : (
                      <EmptyRows colSpan={2} />
                    )}
                  </tbody>
                </table>
              </div>
            </ReportSection>

            <ReportSection
              title="Recyclable vs Non-Recyclable"
              description="Recorded waste weight by recycling classification."
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="px-4 py-3 font-medium">Classification</th>
                      <th className="px-4 py-3 text-right font-medium">Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recycledVsNonRecycled.length ? (
                      data.recycledVsNonRecycled.map((item, index) => (
                        <tr key={`${item.name}-${index}`} className="border-b border-border last:border-0">
                          <td className="px-4 py-3 font-medium text-heading">{item.name}</td>
                          <td className="px-4 py-3 text-right">{weight(item.weight)}</td>
                        </tr>
                      ))
                    ) : (
                      <EmptyRows colSpan={2} />
                    )}
                  </tbody>
                </table>
              </div>
            </ReportSection>
          </div>

          <ReportSection
            title="Area-wise Collection Report"
            description="Collection request volume and collected waste by service area."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="px-4 py-3 font-medium">City</th>
                    <th className="px-4 py-3 font-medium">Area</th>
                    <th className="px-4 py-3 font-medium">Requests</th>
                    <th className="px-4 py-3 font-medium">Collected Weight</th>
                  </tr>
                </thead>
                <tbody>
                  {data.areaStats.length ? (
                    data.areaStats.map((item, index) => (
                      <tr key={`${item.city}-${item.areaName}-${index}`} className="border-b border-border last:border-0">
                        <td className="px-4 py-3">{item.city}</td>
                        <td className="px-4 py-3 font-medium text-heading">{item.areaName}</td>
                        <td className="px-4 py-3">{number(item.requests)}</td>
                        <td className="px-4 py-3">{weight(item.collectedWeight)}</td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRows colSpan={4} />
                  )}
                </tbody>
              </table>
            </div>
          </ReportSection>

          <ReportSection
            title="Recycling Center Performance"
            description="Recorded recyclable and non-recyclable waste processed by each center."
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Recycling Center</th>
                    <th className="px-4 py-3 font-medium">Records</th>
                    <th className="px-4 py-3 font-medium">Recyclable</th>
                    <th className="px-4 py-3 font-medium">Non-Recyclable</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recyclingCenterPerformance.length ? (
                    data.recyclingCenterPerformance.map((item) => (
                      <tr key={item.centerId} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-medium text-heading">{item.centerName}</td>
                        <td className="px-4 py-3">{number(item.records)}</td>
                        <td className="px-4 py-3">{weight(item.recyclableWeight)}</td>
                        <td className="px-4 py-3">{weight(item.nonRecyclableWeight)}</td>
                      </tr>
                    ))
                  ) : (
                    <EmptyRows colSpan={4} />
                  )}
                </tbody>
              </table>
            </div>
          </ReportSection>

          <p className="text-xs text-muted-foreground print:mt-6">
            Report values are retrieved from the existing Admin Dashboard analytics API.
          </p>
        </>
      ) : null}
    </main>
  );
}
