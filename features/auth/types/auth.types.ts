export const ROLES = ["admin", "company", "owner", "sales", "cleaner"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "أدمن",
  company: "شركة",
  owner: "مالك",
  sales: "سيلز",
  cleaner: "منظف غرف",
};

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  picks?: string[]; // وحدات السيلز في بروفايله
  companyId?: string; // السيلز اللي الشركة ضافته
  discount?: number; // نسبة خصم الشركة على كل الوحدات، الأدمن بس هو اللي بيحددها
  points?: number; // رصيد نقاط المالك (بيديها الأدمن) للتمييز
  partnerDiscount?: number; // الخصم الفعلي للمستخدم: الشركة بنسبتها، وسيلز الشركة بنسبة شركته
}

// المستخدم زي ما هو متخزن (فيه الباسورد المشفر). مبيطلعش من السيرفر
export type StoredUser = User & { passwordHash: string };
