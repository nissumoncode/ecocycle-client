"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AlertCircle, ArrowLeft, RefreshCw } from "lucide-react";

function PaymentFailedContent() {
  const searchParams = useSearchParams();
  const requestId = searchParams.get("requestId");

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-red-500/10">
          <AlertCircle className="size-9 text-red-600" />
        </div>

        <h1 className="text-2xl font-bold text-heading">
          Payment Failed
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Unfortunately, your payment could not be completed. No successful
          payment has been confirmed. Please check your payment details or
          try again.
        </p>

        {requestId && (
          <Link
            href={`/dashboard/requests/${requestId}`}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <RefreshCw className="size-4" />
            Retry Payment
          </Link>
        )}

        <Link
          href="/dashboard/payments"
          className="mt-4 inline-flex w-full items-center justify-center rounded-lg border border-border px-5 py-3 text-sm font-semibold text-heading transition-colors hover:bg-muted"
        >
          View Payment History
        </Link>

        <Link
          href="/dashboard"
          className="mt-5 inline-flex items-center justify-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}

export default function PaymentFailedPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[70vh] items-center justify-center">
          <p className="text-sm text-muted-foreground">Loading...</p>
        </main>
      }
    >
      <PaymentFailedContent />
    </Suspense>
  );
}
