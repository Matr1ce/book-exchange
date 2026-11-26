import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";
import type { AuthResponse, User } from "../types";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  updateUserState: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() =>
    Boolean(localStorage.getItem("token")),
  );

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem("token");

    if (token) {
      api
        .get<User>("/auth/me")
        .then(({ data }) => {
          if (!active) return;
          setUser({
            id: data.id,
            name: data.name,
            email: data.email,
            role: data.role,
            avatarUrl: data.avatarUrl,
          });
        })
        .catch(() => {
          if (!active) return;
          localStorage.removeItem("token");
          setUser(null);
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }

    const handleForceLogout = () => {
      setUser(null);
    };

    window.addEventListener("auth-logout", handleForceLogout);
    return () => {
      active = false;
      window.removeEventListener("auth-logout", handleForceLogout);
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    const { data } = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
  ): Promise<User> => {
    const { data } = await api.post<AuthResponse>("/auth/register", {
      name,
      email,
      password,
    });
    localStorage.setItem("token", data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  const updateUserState = (updated: User) => {
    setUser(updated);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        login,
        register,
        logout,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};
