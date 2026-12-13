"use client";
import type { ReactNode } from "react";
import { useAuth } from "@/contexts/auth-context";
import type { Permission } from "@/lib/permissions";

export function Can({ permission, children, fallback = null }: { permission: Permission; children: ReactNode; fallback?: ReactNode }) {
  return useAuth().can(permission) ? children : fallback;
}
