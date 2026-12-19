import "server-only";
import { hasRole } from "@/features/auth/domain/roles";
import type { Role } from "@/features/auth/types/auth.types";
import { fail } from "./http";
import { getSessionUser } from "@/features/auth/server";

// مستخدم داخل وله role من المسموح
export async function requireRole(roles: Role[]) {
  const user = await getSessionUser();
  if (!user) return { user: null, error: fail("سجل دخول الأول", 401) };
  if (!hasRole(user.role, roles)) return { user: null, error: fail("مش مسموح", 403) };
  return { user, error: null };
}
