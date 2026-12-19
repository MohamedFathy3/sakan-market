import type { Role } from "@/features/auth/types/auth.types";

// كل حاجة بتتحدد بالـ role بس
export const SELLERS: Role[] = ["admin", "company", "owner"]; // بينشروا وحدات
export const USER_MANAGERS: Role[] = ["admin", "company"];

export const hasRole = (role: Role | undefined, roles: Role[]) => !!role && roles.includes(role);
