import type { z } from "zod";
import type { bannerSchema } from "../schemas/banner.schema";

export type CreateBannerDto = z.infer<typeof bannerSchema>;

export interface Banner extends CreateBannerDto {
  id: string;
  to: string;
  active: boolean;
}

export const PLACEMENT_LABELS: Record<Banner["placement"], string> = {
  home: "الصفحة الرئيسية",
  listings: "صفحة الوحدات: شريط فوق",
  grid: "صفحة الوحدات: كارت وسط الوحدات",
  "unit-top": "تفاصيل الوحدة: فوق",
  "unit-side": "تفاصيل الوحدة: على الجنب",
  float: "عايم على جانب الموقع",
};
export const FLOAT_PAGE_LABELS: Record<Banner["pages"], string> = { all: "كل الصفحات", home: "الرئيسية", listings: "صفحة الوحدات", unit: "تفاصيل الوحدة" };
