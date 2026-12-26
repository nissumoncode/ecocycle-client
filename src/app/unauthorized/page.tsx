import Link from "next/link";
import { LockKeyhole, LogIn, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <LockKeyhole className="size-7" />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-amber-600 dark:text-amber-400">
          Error 401
        </p>
        <h1 className="mt-2 text-2xl font-bold text-heading">
          Authentication Required
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Please sign in to your EcoCycle account to access this protected page.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/login">
              <LogIn className="size-4" />
              Sign In
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <Home className="size-4" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
