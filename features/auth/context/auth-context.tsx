"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, type ReactNode } from "react";
import { queryKeys } from "@/lib/query-keys";
import { authService } from "@/features/auth/services/auth.service";
import type { User } from "@/features/auth/types/auth.types";

interface AuthValue {
  user: User | null;
  isLoading: boolean;
  setUser: (user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const { data: user = null, isLoading } = useQuery({ queryKey: queryKeys.me, queryFn: authService.me });
  const logout = useMutation({
    mutationFn: authService.logout,
    // تحميل كامل للصفحة بيمسح كل كاش المستخدم
    onSuccess: () => window.location.assign("/"),
  });

  const value: AuthValue = {
    user,
    isLoading,
    // بنمسح كاش المستخدم اللي قبله
    setUser: (next) => {
      client.removeQueries({ predicate: (q) => q.queryKey[0] !== "me" });
      client.setQueryData(queryKeys.me, next);
    },
    logout: () => logout.mutate(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth لازم يتستخدم جوه AuthProvider");
  return context;
}
