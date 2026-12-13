import type { Role } from "@/types/auth";

// المكان الوحيد اللي بتتعدل فيه الصلاحيات
const matrix = {
  admin: ["listings.create", "listings.viewAll", "listings.moderate", "users.view"],
  company: ["listings.create"],
  owner: ["listings.create"],
  marketer: ["links.view"],
} as const satisfies Record<Role, readonly string[]>;

export type Permission = (typeof matrix)[Role][number];

export const can = (role: Role | undefined, permission: Permission) =>
  !!role && (matrix[role] as readonly Permission[]).includes(permission);
