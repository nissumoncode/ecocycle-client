"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock3,
  AlertCircle,
  RefreshCw,
  ArrowLeft,
} from "lucide-react";
import { paymentService } from "@/features/payments/services/payment.service";
import type { PaymentRecord } from "@/features/payments/types/payment.types";
import { formatCurrency } from "@/lib/formatters";

type VerificationStatus = "loading" | "paid" | "failed" | "processing" | "error";

export default function PaymentSuccessPage() {
  const [status, setStatus] = useState<VerificationStatus>("loading");
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const verifyPayment = async () => {
      const sessionId = new URLSearchParams(window.location.search).get(
        "session_id"
      );

      if (!sessionId) {
        setError("Stripe Checkout session ID is missing.");
        setStatus("error");
        return;
      }

      try {
        for (let attempt = 0; attempt < 15; attempt++) {
          if (!active) return;

          const result =
            await paymentService.getPaymentBySessionId(sessionId);

          if (!active) return;

          setPayment(result);

          if (result.status === "PAID") {
            setStatus("paid");
            return;
          }

          if (result.status === "FAILED") {
            setStatus("failed");
            return;
          }

          if (attempt < 14) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
          }
        }

        if (active) setStatus("processing");
      } catch {
        if (active) {
          setError(
            "We could not verify your payment right now. Please check your payment history."
          );
          setStatus("error");
        }
      }
    };

    void verifyPayment();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        {status === "loading" && (
          <>
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-blue-500/10">
              <RefreshCw className="size-8 animate-spin text-blue-600" />
            </div>
            <h1 className="text-2xl font-bold text-heading">
              Verifying Payment
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Please wait while we confirm your payment with our payment
              provider. Do not close this page.
            </p>
          </>
        )}

        {status === "paid" && (
          <>
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle2 className="size-9 text-emerald-600" />
            </div>
            <h1 className="text-2xl font-bold text-heading">
              Payment Successful!
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Your payment has been verified successfully. Thank you for
              choosing EcoCycle.
            </p>

            {payment && (
              <div className="my-6 space-y-3 rounded-xl bg-muted/50 p-4 text-left">
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">Request Number</span>
                  <span className="font-semibold text-heading">
                    {payment.requestNumber}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span className="font-semibold text-heading">
                    {formatCurrency(payment.amount)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-sm">
                  <span className="text-muted-foreground">Payment Status</span>
                  <span className="font-semibold text-emerald-600">PAID</span>
                </div>
              </div>
            )}

            {payment && (
              <Link
                href={`/dashboard/requests/${payment.requestId}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                View Collection Request
              </Link>
            )}
          </>
        )}

        {status === "failed" && (
          <>
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-red-500/10">
              <AlertCircle className="size-9 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-heading">Payment Failed</h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Your payment could not be completed. You can return to your
              collection request and try again.
            </p>
            {payment && (
              <Link
                href={`/dashboard/requests/${payment.requestId}`}
                className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                Retry Payment
              </Link>
            )}
          </>
        )}

        {status === "processing" && (
          <>
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-amber-500/10">
              <Clock3 className="size-9 text-amber-600" />
            </div>
            <h1 className="text-2xl font-bold text-heading">
              Payment Processing
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Your payment is still awaiting confirmation. Please check your
              payment history shortly. Do not make another payment while this
              one is processing.
            </p>
            <Link
              href="/dashboard/payments"
              className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              View Payment History
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-amber-500/10">
              <AlertCircle className="size-9 text-amber-600" />
            </div>
            <h1 className="text-2xl font-bold text-heading">
              Unable to Verify Payment
            </h1>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {error}
            </p>
            <Link
              href="/dashboard/payments"
              className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              View Payment History
            </Link>
          </>
        )}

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
