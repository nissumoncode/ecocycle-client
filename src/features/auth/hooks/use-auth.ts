import { authClient } from "@/lib/auth-client";

export function useAuth() {
  const session = authClient.useSession();

  const signOut = async () => {
    const result = await authClient.signOut();

    if (!result.error) {
      await session.refetch();
    }

    return result;
  };

  return {
    user: session.data?.user ?? null,
    isPending: session.isPending,
    isAuthenticated: Boolean(session.data?.user),
    refetchSession: session.refetch,
    signOut,
  };
}
