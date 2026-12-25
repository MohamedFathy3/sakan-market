import type { z } from "zod";
import type { activityActionSchema, activityFiltersSchema, activitySchema } from "@/features/activities/schemas/activity.schema";
import type { ListingStatus } from "@/features/listings/types/listing.types";

export type CreateActivityDto = z.infer<typeof activitySchema>;
export type ActivityAction = z.infer<typeof activityActionSchema>;
export type ActivityCategory = CreateActivityDto["category"];
export type PriceUnit = CreateActivityDto["priceUnit"];

export interface Activity extends CreateActivityDto {
  id: string;
  ownerId: string;
  ownerName?: string;
  categoryName?: string; // اسم النوع، السيرفر بيحطه من «أنواع الأنشطة»
  status: ListingStatus;
  active: boolean; // صاحب النشاط بيوقفه من غير مراجعة
  verified: boolean; // توثيق الأدمن
  featured?: boolean;
  createdAt: string;
}

export type ActivityFilters = z.infer<typeof activityFiltersSchema>;
export type DurationBucket = ActivityFilters["duration"][number];
export type ActivitySort = ActivityFilters["sort"];

export const UNIT_LABELS: Record<PriceUnit, string> = { person: "للفرد", ride: "للرحلة", hour: "للساعة" };
export const UNIT_FILTER_LABELS: Record<PriceUnit, string> = { person: "بالفرد", ride: "بالرحلة / المركب", hour: "بالساعة" };
export const DURATION_LABELS: Record<DurationBucket, string> = { short: "15–20 دقيقة", medium: "30 دقيقة", long: "ساعة أو أكتر" };
export const SORT_LABELS: Record<ActivitySort, string> = { featured: "المميزة أولاً", cheap: "الأرخص", expensive: "الأغلى" };

export const durationBucket = (minutes: number): DurationBucket => (minutes <= 20 ? "short" : minutes <= 45 ? "medium" : "long");
// صورة احتياطي لو النشاط من غير صورة: الأنواع الجديدة بتاخد صورة المركب
const ART: Record<string, string> = {
  banana: "/art/banana.svg", tube: "/art/banana.svg", jetski: "/art/jetski.svg", flyboard: "/art/jetski.svg", parasailing: "/art/boat.svg", speedboat: "/art/boat.svg",
};
export const categoryArt = (category: ActivityCategory) => ART[category] ?? "/art/boat.svg";
