import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center px-4 text-center">
      <SearchX className="mb-6 h-16 w-16 text-primary" />

      <h1 className="text-7xl font-bold tracking-tight text-heading">404</h1>

      <h2 className="mt-4 text-2xl font-semibold text-heading">
        Page Not Found
      </h2>

      <p className="mt-3 max-w-md text-sm text-muted-foreground">
        Sorry, the page you are looking for does not exist or may have been
        moved.
      </p>

      <Link
        href="/"
        className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>
    </main>
  );
}
