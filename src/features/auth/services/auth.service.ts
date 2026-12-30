import { authClient } from "@/lib/auth-client";
import type { LoginInput, RegisterInput } from "../validations/auth.schema";

export async function registerWithEmail(data: RegisterInput) {
  return authClient.signUp.email(data as never);
}

export async function loginWithEmail(data: LoginInput) {
  return authClient.signIn.email(data);
}

export async function loginWithGoogle(nextPath?: string) {
  const callbackUrl = new URL("/auth/callback", window.location.origin);

  if (nextPath) {
    callbackUrl.searchParams.set("next", nextPath);
  }

  return authClient.signIn.social({
    provider: "google",
    callbackURL: callbackUrl.toString(),
  });
}

export async function logout() {
  return authClient.signOut();
}

