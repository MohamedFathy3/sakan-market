"use client";
import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { hasRole } from "@/features/auth/domain/roles";
import type { Role } from "@/features/auth/types/auth.types";

export function RoleOnly({ roles, children, fallback = <p>الصفحة دي مش متاحة لحسابك.</p> }: { roles: Role[]; children: ReactNode; fallback?: ReactNode }) {
  return hasRole(useAuth().user?.role, roles) ? children : fallback;
}
