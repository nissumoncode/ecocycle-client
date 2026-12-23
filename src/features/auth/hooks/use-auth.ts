import { authClient } from "@/lib/auth-client";

export function useAuth() {
  const session = authClient.useSession();

  const signOut = async () => {
    return authClient.signOut();
  };

  return {
    user: session.data?.user ?? null,
    isPending: session.isPending,
    isAuthenticated: Boolean(session.data?.user),
    signOut,
  };
}