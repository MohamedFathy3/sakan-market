import type { Role } from "@/features/auth/types/auth.types";

// كل حاجة بتتحدد بالـ role بس
export const SELLERS: Role[] = ["admin", "company", "owner", "broker"]; // بينشروا وحدات وأنشطة
export const USER_MANAGERS: Role[] = ["admin", "company"];
// بيضيفوا وحدات وأنشطة جديدة. السيلز بيضيف بس (مايعدّلش ولا يمسح)
export const CREATORS: Role[] = [...SELLERS, "sales"];
export const isCreateOnly = (role: Role | undefined) => role === "sales";
// السوبر سيلز بيعمل شغل السيلز وشغل المنظف مع بعض
// البروكر بيسوّق زي السيلز، وكمان بينشر وحداته وأنشطته (من غير تنظيف)
export const SALES_ROLES: Role[] = ["sales", "super_sales", "broker"];
export const CLEANER_ROLES: Role[] = ["cleaner", "super_sales"];
export const isSales = (role: Role | undefined) => !!role && SALES_ROLES.includes(role);
export const isCleaner = (role: Role | undefined) => !!role && CLEANER_ROLES.includes(role);

export const hasRole = (role: Role | undefined, roles: Role[]) => !!role && roles.includes(role);
