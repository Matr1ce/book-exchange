import { useCallback, useEffect, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/auth.api";
import { AuthContext } from "../hooks/useAuth";
import type { User, UserProfile } from "../types";

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const hasToken = Boolean(localStorage.getItem("token"));

  const profileQuery = useQuery<UserProfile>({
    queryKey: ["profile"],
    queryFn: authApi.getMe,
    enabled: hasToken,
    retry: false,
  });

  const syncUser = useCallback(
    (nextUser: User | null) => {
      if (!nextUser) {
        queryClient.removeQueries({ queryKey: ["profile"] });
        return;
      }

      queryClient.setQueryData<UserProfile>(["profile"], (prev) =>
        prev
          ? { ...prev, ...nextUser }
          : {
              ...nextUser,
              createdAt: new Date().toISOString(),
              booksCount: 0,
              receivedExchanges: [],
              sentExchanges: [],
            },
      );
    },
    [queryClient],
  );

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    syncUser(null);
  }, [syncUser]);

  useEffect(() => {
    const handleForceLogout = () => {
      syncUser(null);
    };

    window.addEventListener("auth-logout", handleForceLogout);
    return () => window.removeEventListener("auth-logout", handleForceLogout);
  }, [syncUser]);

  const login = async (email: string, password: string): Promise<User> => {
    const data = await authApi.login(email, password);
    localStorage.setItem("token", data.token);
    syncUser(data.user);
    void queryClient.invalidateQueries({ queryKey: ["profile"] });
    return data.user;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
  ): Promise<User> => {
    const data = await authApi.register(name, email, password);
    localStorage.setItem("token", data.token);
    syncUser(data.user);
    void queryClient.invalidateQueries({ queryKey: ["profile"] });
    return data.user;
  };

  const currentUser: User | null = profileQuery.data
    ? {
        id: profileQuery.data.id,
        name: profileQuery.data.name,
        email: profileQuery.data.email,
        role: profileQuery.data.role,
        avatarUrl: profileQuery.data.avatarUrl,
      }
    : null;

  return (
    <AuthContext.Provider
      value={{
        user: currentUser,
        isLoading: hasToken && profileQuery.isLoading,
        isAuthenticated: Boolean(currentUser),
        isAdmin: currentUser?.role === "admin",
        login,
        register,
        logout,
        syncUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
