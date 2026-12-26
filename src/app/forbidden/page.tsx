"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldAlert, Home, LogIn, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { ROUTES } from "@/constants/routes";

export default function ForbiddenPage() {
  const { signOut } = useAuth();
  const [switching, setSwitching] = useState(false);

  const handleSwitchAccount = async () => {
    try {
      setSwitching(true);

      const result = await signOut();

      if (result.error) {
        toast.error(result.error.message || "Unable to sign out. Please try again.");
        setSwitching(false);
        return;
      }

      window.location.replace(ROUTES.LOGIN);
    } catch {
      toast.error("Unable to switch account. Please try again.");
      setSwitching(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-7" />
        </div>

        <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-destructive">
          Error 403
        </p>

        <h1 className="mt-2 text-2xl font-bold text-heading">
          Access Forbidden
        </h1>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          You do not have permission to view this page with your current role.
          Please return to your own workspace or sign in with an authorized account.
        </p>

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild disabled={switching}>
            <Link href="/">
              <Home className="size-4" />
              Back to Home
            </Link>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleSwitchAccount}
            disabled={switching}
          >
            {switching ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <LogIn className="size-4" />
            )}
            {switching ? "Signing out..." : "Switch Account"}
          </Button>
        </div>
      </div>
    </main>
  );
}