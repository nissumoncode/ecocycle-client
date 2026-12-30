"use client";

import { useState } from "react";
import Link from "next/link";

import { Eye, EyeOff, Leaf, Loader2, Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { loginSchema } from "../validations/auth.schema";
import { loginWithEmail, loginWithGoogle } from "../services/auth.service";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { getDashboardRoute, ROUTES } from "@/constants/routes";
import { AuthVisual } from "./auth-visual";

function getSafeNextPath(): string | null {
  const next = new URLSearchParams(window.location.search).get("next");

  if (!next || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) {
    return null;
  }

  try {
    const url = new URL(next, window.location.origin);
    return url.origin === window.location.origin
      ? `${url.pathname}${url.search}${url.hash}`
      : null;
  } catch {
    return null;
  }
}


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
export default function LoginForm() {

  const { refetchSession } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validation = loginSchema.safeParse({ email, password });

    if (!validation.success) {
      toast.error(
        validation.error.issues[0]?.message ?? "Please check your information",
      );
      return;
    }

    try {
      setLoading(true);
      const result = await loginWithEmail(validation.data);

      if (result.error) {
        toast.error(result.error.message || "Login failed. Please try again.");
        return;
      }

      await refetchSession();

      toast.success("Welcome back! Login successful.");

      const nextPath = getSafeNextPath();
      const userRole = (
        result.data?.user as { role?: string } | undefined
      )?.role;

      const destination =
        nextPath && isNextPathAllowedForRole(nextPath, userRole)
          ? nextPath
          : getDashboardRoute(userRole);

      window.location.replace(destination);
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setGoogleLoading(true);
      const result = await loginWithGoogle(getSafeNextPath() ?? undefined);

      if (result.error) {
        toast.error(result.error.message || "Google login failed");
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Unable to login with Google");
      setGoogleLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-2">
      <AuthVisual
        title="Welcome back to a greener world."
        description="Sign in to manage your waste collection, track your recycling activities, and make a positive impact on the environment."
      />

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link
            href={ROUTES.HOME}
            className="mb-10 inline-flex items-center gap-2 text-xl font-bold text-foreground lg:hidden"
          >
            <Leaf className="h-7 w-7 text-primary" />
            EcoCycle
          </Link>

          <div className="mb-8">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">
              Welcome back
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Sign in to EcoCycle
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Enter your details to access your account.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="login-email"
                className="text-sm font-medium text-foreground"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="login-password"
                className="text-sm font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="h-12 w-full rounded-xl border border-border bg-card pl-11 pr-12 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <Eye className="h-5 w-5" />
                  ) : (
                    <EyeOff className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="my-6 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading || googleLoading}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-border bg-card text-sm font-semibold text-foreground transition hover:bg-muted disabled:opacity-60"
          >
            {googleLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.75 7.18l7.27 5.64c4.24-3.92 6.69-9.7 6.69-17.29Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.27-5.64c-2.02 1.36-4.6 2.16-8.64 2.16-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                />
              </svg>
            )}
            Continue with Google
          </button>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href={ROUTES.REGISTER}
              className="font-semibold text-primary hover:underline"
            >
              Create an account
            </Link>
          </p>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            By continuing, you agree to EcoCycle&apos;s Terms and Privacy
            Policy.
          </p>
        </div>
      </section>
    </main>
  );
}
