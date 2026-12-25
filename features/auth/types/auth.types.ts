export const ROLES = ["admin", "company", "owner", "sales", "cleaner", "super_sales", "broker"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  admin: "أدمن",
  company: "شركة",
  owner: "مالك",
  sales: "سيلز",
  cleaner: "منظف غرف",
  super_sales: "سوبر سيلز", // سيلز ومنظف في نفس الحساب
  broker: "بروكر", // سيلز + بيضيف وحداته وأنشطته
};

export const IDENTITY_DOCS = ["front", "back", "selfie"] as const;
export type IdentityDoc = (typeof IDENTITY_DOCS)[number];
export const IDENTITY_DOC_LABELS: Record<IdentityDoc, string> = { front: "البطاقة (وش)", back: "البطاقة (ضهر)", selfie: "الصورة الشخصية" };
export type IdentityStatus = "pending" | "verified" | "rejected";
export const IDENTITY_STATUS_LABELS: Record<IdentityStatus, string> = { pending: "مستني المراجعة", verified: "الهوية متأكدة", rejected: "مرفوضة" };

// بيانات الهوية: الصور متخزنة لوحدها ومحدش بيشوفها غير الأدمن وصاحبها
export interface Identity {
  docs: Partial<Record<IdentityDoc, string>>; // مفتاح كل صورة في التخزين الخاص
  status: IdentityStatus;
  submittedAt: string;
  note?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  picks?: string[]; // وحدات السيلز في بروفايله
  avatarUrl?: string; // صورة المسوق اللي بتظهر للعملاء في صفحته (مش صورة البطاقة)
  companyId?: string; // السيلز اللي الشركة ضافته
  discount?: number; // نسبة خصم الشركة على كل الوحدات، الأدمن بس هو اللي بيحددها
  points?: number; // رصيد نقاط المالك (بيديها الأدمن) للتمييز
  partnerDiscount?: number; // الخصم الفعلي للمستخدم: الشركة بنسبتها، وسيلز الشركة بنسبة شركته
  nationalId?: string; // للأدمن وصاحب الحساب بس، ولغيرهم بيطلع مستخبي
  identityStatus?: IdentityStatus;
  identityDocs?: IdentityDoc[]; // الصور اللي متسجلة (من غير مكانها)
  identityNote?: string;
}

// المستخدم زي ما هو متخزن (فيه الباسورد المشفر). مبيطلعش من السيرفر
export type StoredUser = User & { passwordHash: string; identity?: Identity };
