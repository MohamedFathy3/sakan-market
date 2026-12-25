import { z } from "zod";
import { PAY_METHODS } from "@/features/listings/schemas/listing.schema";

export const BOOKING_SOURCES = ["دوبيزل", "فيسبوك", "إنستجرام", "الموقع", "عميل مباشر ","سناب شات ","تيك توك","أخرى"] as const;

export const bookingSchema = z
  .object({
    listingId: z.string().min(1),
    name: z.string().trim().min(2, "اكتب اسمك").max(60),
    phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح"),
    checkIn: z.iso.date(),
    checkOut: z.iso.date(),
    referrer: z.string().max(60).optional(),
    guests: z.number().int().min(1).max(100).optional(),
    promoCode: z.string().trim().max(20).optional(),
  })
  .refine((v) => v.checkOut > v.checkIn, { path: ["checkOut"], message: "المغادرة لازم تكون بعد الوصول" });

// حجز بيسجله صاحب الوحدة أو الأدمن من التقويم
export const manualBookingSchema = z
  .object({
    listingId: z.string().min(1, "اختار الوحدة"),
    name: z.string().trim().min(2, "اكتب اسم الضيف").max(60),
    phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح").or(z.literal("")).optional(),
    referrerId: z.string().max(60).optional(),
    checkIn: z.iso.date(),
    checkOut: z.iso.date(),
    total: z.number({ error: "اكتب السعر الإجمالي" }).min(0).max(1_000_000_000),
    status: z.enum(["new", "confirmed"]),
    adults: z.number().int().min(0).max(100).optional(),
    children: z.number().int().min(0).max(100).optional(),
    insurance: z.number().min(0).max(1_000_000_000).optional(),
    paid: z.number().min(0).max(1_000_000_000).optional(),
    payMethod: z.enum(PAY_METHODS).or(z.literal("")).optional(),
    source: z.enum(BOOKING_SOURCES).optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((v) => v.checkOut > v.checkIn, { path: ["checkOut"], message: "المغادرة لازم تكون بعد الوصول" })
  .refine((v) => (v.paid ?? 0) <= v.total, { path: ["paid"], message: "المدفوع أكبر من الإجمالي" });

const bookingEditFieldsSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسم الضيف").max(60),
  phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح").or(z.literal("")).optional(),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  total: z.number({ error: "اكتب السعر الإجمالي" }).min(0).max(1_000_000_000),
  status: z.enum(["new", "confirmed", "cancelled"]),
  adults: z.number().int().min(0).max(100).optional(),
  children: z.number().int().min(0).max(100).optional(),
  insurance: z.number().min(0).max(1_000_000_000).optional(),
  paid: z.number().min(0).max(1_000_000_000).optional(),
  payMethod: z.enum(PAY_METHODS).or(z.literal("")).optional(),
  source: z.enum(BOOKING_SOURCES).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const bookingEditSchema = bookingEditFieldsSchema
  .refine((v) => v.checkOut > v.checkIn, { path: ["checkOut"], message: "المغادرة لازم تكون بعد الوصول" })
  .refine((v) => (v.paid ?? 0) <= v.total, { path: ["paid"], message: "المدفوع أكبر من الإجمالي" });

export const bookingUpdateSchema = bookingEditFieldsSchema.partial().extend({
  commissionPaid: z.boolean().optional(),
}).refine((v) => (v.checkIn === undefined) === (v.checkOut === undefined), {
  path: ["checkOut"], message: "تاريخ الوصول والمغادرة مطلوبين مع بعض",
}).refine((v) => !v.checkIn || !v.checkOut || v.checkOut > v.checkIn, {
  path: ["checkOut"], message: "المغادرة لازم تكون بعد الوصول",
});

export const promoCheckSchema = z.object({ code: z.string().trim().min(1).max(20), listingId: z.string().min(1), checkIn: z.iso.date(), checkOut: z.iso.date() });

export type CreateBookingDto = z.infer<typeof bookingSchema>;
export type ManualBookingDto = z.infer<typeof manualBookingSchema>;
export type BookingEditDto = z.infer<typeof bookingEditSchema>;
export type BookingUpdateDto = z.infer<typeof bookingUpdateSchema>;
export type PromoCheckDto = z.infer<typeof promoCheckSchema>;

// باراميترات صفحة الإعلان: لينك المسوق وتواريخ الإقامة المقترحة
export const stayQuerySchema = z.object({
  ref: z.string().trim().max(60).optional().catch(undefined),
  checkIn: z.iso.date().optional().catch(undefined),
  checkOut: z.iso.date().optional().catch(undefined),
  guests: z.coerce.number().int().min(1).max(100).optional().catch(undefined),
});
