import type { z } from "zod";
import type { listingFiltersSchema, listingSchema, paymentSchema, pricingSchema, rulesSchema, settingsSchema, staySchema } from "../schemas/listing.schema";

export type Purpose = "sale" | "rent";
export type ListingType = CreateListingDto["type"];
export type ListingStatus = "pending" | "approved" | "rejected";

// النوع ده هو نفسه اللي بيتبعت للـ API
export type CreateListingDto = z.infer<typeof listingSchema>;
export type UpdateListingDto = CreateListingDto;
export type Pricing = z.infer<typeof pricingSchema>;
export type ListingSettings = z.infer<typeof settingsSchema>;
export type BookingRules = z.infer<typeof rulesSchema>;
export type PaymentTerms = z.infer<typeof paymentSchema>;
export type StayPolicy = z.infer<typeof staySchema>;

export interface Listing extends Omit<CreateListingDto, "price"> {
  id: string;
  price: number; // البيع: الإجمالي، الإيجار: الليلة، أو الشهر لو بالشهر بس. 0 = لسه متحددش
  ownerId: string;
  contactPhone: string;
  status: ListingStatus;
  featured?: boolean;
  elite?: boolean; // علامة Elite، الأدمن بس
  hidden?: boolean;
  badge?: string;
  pricing?: Pricing;
  minNights?: number;
  commission?: number; // نسبة المسوق، مش بتطلع للعامة
  cleaningRequestedAt?: string; // الأدمن طلب تنظيف ولسه ما اتنفذش
  cleaningTasks?: string[]; // البنود اللي الأدمن اختارها لأمر التنظيف الحالي
  cleanerId?: string; // المنظف المسؤول عن الوحدة، الأدمن بس بيحدده
  blocked?: string[]; // أيام صاحب الوحدة قافلها
  rules?: BookingRules;
  terms?: PaymentTerms;
  stay?: StayPolicy;
  ownerName?: string;
  createdAt: string;
}

export type Moderation = Partial<Pick<Listing, "status" | "featured" | "elite">>;

// فلاتر البحث مشتقة من الـ schema
export type ListingFilters = z.infer<typeof listingFiltersSchema>;

export const PURPOSE_LABELS: Record<Purpose, string> = { sale: "للبيع", rent: "للإيجار" };
export const TYPE_LABELS: Record<ListingType, string> = { chalet: "شاليه", apartment: "شقة", villa: "فيلا", studio: "استوديو" };
export const TYPE_PLURALS: Record<ListingType, string> = { chalet: "شاليهات", apartment: "شقق", villa: "فيلات", studio: "استوديوهات" };
export const STATUS_LABELS: Record<ListingStatus, string> = {
  pending: "في انتظار المراجعة",
  approved: "منشور",
  rejected: "مرفوض",
};

export const DETAIL_LABELS = {
  ownership: { label: "الملكية", values: { primary: "أول بيع", resale: "إعادة بيع" } },
  completion: { label: "حالة البناء", values: { ready: "جاهز", offplan: "تحت الإنشاء" } },
  finishing: { label: "التشطيب", values: { finished: "متشطب", semi: "نص تشطيب", none: "من غير تشطيب" } },
  furnished: { label: "الفرش", values: { yes: "مفروش", no: "غير مفروش" } },
  payment: { label: "طريقة الدفع", values: { cash: "كاش", installment: "تقسيط", both: "كاش أو تقسيط" } },
} as const;
export type DetailKey = keyof typeof DETAIL_LABELS;
