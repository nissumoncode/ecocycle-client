"use client";

import { useEffect } from "react";
import Link from "next/link";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error("Root application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <main className="flex min-h-screen flex-col items-center justify-center px-4 py-12 text-center">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">
              EcoCycle
            </p>

            <h1 className="mt-5 text-3xl font-bold tracking-tight text-heading">
              500 - Internal Server Error
            </h1>

            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              An unexpected application error occurred. Please try again.
              If the problem continues, contact support.
            </p>

            {error.digest && (
              <p className="mt-4 text-xs text-muted-foreground">
                Error ID: {error.digest}
              </p>
            )}

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={reset}
                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                Try again
              </button>

              <Link
                href="/"
                className="rounded-lg border border-border px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Back to Home
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
