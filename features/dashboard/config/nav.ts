import { USER_MANAGERS } from "@/features/auth/domain/roles";
import type { Role } from "@/features/auth/types/auth.types";

export interface NavLink { href: string; label: string; icon: string; roles?: Role[] }

// قايمة لوحة التحكم: مين يشوف إيه
export const dashboardLinks: NavLink[] = [
  { href: "/dashboard", icon: "M3 11 12 4l9 7v9h-6v-6H9v6H3v-9Z", label: "الرئيسية", roles: ["admin", "owner", "sales"] },
  { href: "/dashboard/listings", icon: "M4 6h16M4 12h16M4 18h10", label: "الوحدات", roles: ["admin", "owner"] },
  // الشركة بتتصفح كل الوحدات في الموقع بخصمها
  { href: "/listings", icon: "M4 6h16M4 12h16M4 18h10", label: "الوحدات", roles: ["company"] },
  { href: "/dashboard/activities", label: "الأنشطة", roles: ["admin", "owner"], icon: "M3 17c2 0 2-1.500 4-1.500S9 17 11 17s2-1.500 4-1.500 2 1.500 4 1.500 2-1.500 2-1.500M5 13l7-9 7 9H5Z" },
  { href: "/dashboard/cities", label: "المدن", roles: ["admin"], icon: "M4 21V9l6-4v16M10 21V3l10 6v12M7 12h.01M7 16h.01M14 10h.01M14 14h.01M14 18h.01" },
  { href: "/dashboard/areas", label: "المناطق", roles: ["admin"], icon: "M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Zm0-9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" },
  { href: "/dashboard/cleaning", label: "التنظيف", roles: ["admin", "cleaner"], icon: "M12 3v4m0 0 5 2-2 12H9L7 9l5-2Zm-3-4h6" },
  { href: "/dashboard/bookings", label: "الحجوزات", roles: ["admin", "owner", "sales"], icon: "M4 6h16v15H4V6Zm0 5h16M8 3v5m8-5v5" },
  { href: "/dashboard/promos", label: "أكواد الخصم", roles: ["admin", "owner"], icon: "M4 4h8l8 8-8 8-8-8V4Zm4 4h.01" },
  { href: "/dashboard/banners", label: "الإعلانات", roles: ["admin"], icon: "M3 5h18v12H3V5Zm5 16h8m-4-4v4" },
  { href: "/dashboard/reports", label: "التقارير", roles: ["admin", "owner", "sales"], icon: "M6 3h9l4 4v14H6V3Zm3 9h7m-7 4h7" },
  { href: "/dashboard/users", icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 10a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 7m2 3a7 7 0 0 1 4 7", label: "المستخدمين", roles: USER_MANAGERS },
  { href: "/dashboard/links", icon: "M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.6-5.6L12 7.4M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.6 5.6L12 16.6", label: "الوحدات واللينكات", roles: ["sales"] },
];
