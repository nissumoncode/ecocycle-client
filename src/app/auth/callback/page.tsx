"use client";

import { useEffect, useRef } from "react";

import { getDashboardRoute } from "@/constants/routes";
import { useAuth } from "@/features/auth/hooks/use-auth";

function isNextPathAllowedForRole(path: string, role?: string): boolean {
  const normalizedRole = role?.toLowerCase();

  if (path === "/admin" || path.startsWith("/admin/")) {
    return normalizedRole === "admin";
  }

  if (path === "/operator" || path.startsWith("/operator/")) {
    return normalizedRole === "operator";
  }

  if (path === "/dashboard" || path.startsWith("/dashboard/")) {
    return normalizedRole === "customer";
  }

  return true;
}

function getSafeNextPath(role?: string): string | null {
  const next = new URLSearchParams(window.location.search).get("next");

  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return null;
  }

  try {
    const url = new URL(next, window.location.origin);

    if (url.origin !== window.location.origin) {
      return null;
    }

    const path = `${url.pathname}${url.search}${url.hash}`;

    return isNextPathAllowedForRole(path, role) ? path : null;
  } catch {
    return null;
  }
}

export default function AuthCallbackPage() {
  const { user, isPending } = useAuth();
  const redirectStarted = useRef(false);

  useEffect(() => {
    if (isPending || redirectStarted.current) {
      return;
    }

    redirectStarted.current = true;

    if (!user) {
      window.location.replace("/login?error=google");
      return;
    }

    const role = (user as { role?: string }).role;
    const normalizedRole = role?.toLowerCase();

    if (!["admin", "operator", "customer"].includes(normalizedRole ?? "")) {
      window.location.replace("/unauthorized");
      return;
    }

    const destination =
      getSafeNextPath(role) ?? getDashboardRoute(role);

    window.location.replace(destination);
  }, [isPending, user]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm text-center">
        <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />

        <h1 className="text-xl font-semibold text-foreground">
          Completing sign in
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Please wait while we securely prepare your EcoCycle dashboard.
        </p>
      </div>
    </main>
  );
}