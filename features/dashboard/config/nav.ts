import { CLEANER_ROLES, USER_MANAGERS } from "@/features/auth/domain/roles";
import type { Role } from "@/features/auth/types/auth.types";

export interface NavLink { href: string; label: string; icon: string; roles?: Role[] }

// قايمة لوحة التحكم: مين يشوف إيه
export const dashboardLinks: NavLink[] = [
  { href: "/dashboard", icon: "M3 11 12 4l9 7v9h-6v-6H9v6H3v-9Z", label: "الرئيسية", roles: ["admin", "owner", "sales", "super_sales", "broker"] },
  { href: "/dashboard/listings", icon: "M4 6h16M4 12h16M4 18h10", label: "الوحدات", roles: ["admin", "owner", "broker"] },
  // الشركة بتتصفح كل الوحدات في الموقع بخصمها
  { href: "/listings", icon: "M4 6h16M4 12h16M4 18h10", label: "الوحدات", roles: ["company"] },
  { href: "/dashboard/activities", label: "الأنشطة", roles: ["admin", "owner", "broker", "sales"], icon: "M3 17c2 0 2-1.500 4-1.500S9 17 11 17s2-1.500 4-1.500 2 1.500 4 1.500 2-1.500 2-1.500M5 13l7-9 7 9H5Z" },
  { href: "/dashboard/locations", label: "مواقع الوحدات", roles: ["admin"], icon: "M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" },
  { href: "/dashboard/activity-types", label: "أنواع الأنشطة", roles: ["admin"], icon: "M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M12 3l5 8H7z" },
  { href: "/dashboard/unit-options", label: "اختيارات الوحدات", roles: ["admin"], icon: "M4 5h16M4 12h16M4 19h16m-11-3 3 3 5-6" },
  { href: "/dashboard/cleaning", label: "التنظيف", roles: ["admin", "cleaner", "super_sales"], icon: "M12 3v4m0 0 5 2-2 12H9L7 9l5-2Zm-3-4h6" },
  { href: "/dashboard/cleaning-history", label: "سجل التنظيف", roles: CLEANER_ROLES, icon: "M3 12a9 9 0 1 0 2.64-6.36L3 8m0-5v5h5m4-1v5l3 2" },
  { href: "/dashboard/bookings", label: "الحجوزات", roles: ["admin", "owner", "sales", "super_sales", "broker"], icon: "M4 6h16v15H4V6Zm0 5h16M8 3v5m8-5v5" },
  { href: "/dashboard/promos", label: "أكواد الخصم", roles: ["admin", "company"], icon: "M4 4h8l8 8-8 8-8-8V4Zm4 4h.01" },
  { href: "/dashboard/points", label: "النقاط", roles: ["admin"], icon: "M12 3l2.700 5.500 6 .900-4.350 4.250 1 6L12 16.800 6.650 19.650l1-6L3.300 9.400l6-.900L12 3Z" },
  { href: "/dashboard/banners", label: "الإعلانات", roles: ["admin"], icon: "M3 5h18v12H3V5Zm5 16h8m-4-4v4" },
  { href: "/dashboard/reports", label: "التقارير", roles: ["admin", "owner", "sales", "super_sales", "broker"], icon: "M6 3h9l4 4v14H6V3Zm3 9h7m-7 4h7" },
  { href: "/dashboard/settings", label: "إعدادات الحجز", roles: ["admin", "owner", "broker"], icon: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.400-3a7.400 7.400 0 0 0-.100-1.200l2-1.600-2-3.400-2.400 1a7 7 0 0 0-2-1.200L14.500 3h-5l-.400 2.600a7 7 0 0 0-2 1.200l-2.400-1-2 3.400 2 1.600a7.400 7.400 0 0 0 0 2.400l-2 1.600 2 3.400 2.400-1a7 7 0 0 0 2 1.200l.400 2.600h5l.400-2.600a7 7 0 0 0 2-1.200l2.400 1 2-3.400-2-1.600c.100-.400.100-.800.100-1.200Z" },
  { href: "/dashboard/users", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 7m2 3a7 7 0 0 1 4 7", label: "المستخدمين", roles: USER_MANAGERS },
  // السيلز بيضيف وحدة جديدة بس
  { href: "/dashboard/listings/new", label: "إضافة وحدة", roles: ["sales"], icon: "M12 5v14m-7-7h14M4 4h16v16H4z" },
  { href: "/dashboard/links", icon: "M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.6-5.6L12 7.4M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.6 5.6L12 16.6", label: "الوحدات واللينكات", roles: ["sales", "super_sales", "broker"] },
];
