import { z } from "zod";

export const ACTIVITY_CATEGORIES = ["banana", "jetski", "tube", "flyboard", "parasailing", "speedboat"] as const;
export const PRICE_UNITS = ["person", "ride", "hour"] as const;

const image = z
  .string()
  .trim()
  .refine((v) => /^https?:\/\//.test(v) || /^\/(art|photos|images)\/[\w.-]+$/.test(v) || /^\/api\/uploads\/[\w-]+$/.test(v), "ارفع صورة النشاط");
const yesNo = z.enum(["yes", "no"]);
const place = z.string().trim().max(60).optional();

export const activitySchema = z.object({
  title: z.string().trim().min(5, "العنوان قصير").max(120),
  description: z.string().trim().min(10, "الوصف قصير").max(1500),
  category: z.enum(ACTIVITY_CATEGORIES),
  location: z.string().trim().min(2, "اكتب اسم المكان واختاره من القايمة").max(80),
  // مسار المكان: المحافظة ← المدينة ← المنطقة ← القرية ← المرحلة (بيتملى من قايمة الأماكن)
  governorate: place,
  city: place,
  zone: place,
  village: place,
  phase: place,
  price: z.number({ error: "اكتب السعر" }).positive("السعر لازم يكون أكبر من صفر").max(10_000_000),
  priceUnit: z.enum(PRICE_UNITS),
  durationMinutes: z.number({ error: "اكتب المدة بالدقايق" }).int().min(5, "أقل مدة 5 دقايق").max(600),
  maxPeople: z.number().int().min(1).max(100).optional(),
  captain: yesNo,
  lifeJackets: yesNo,
  contactPhone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح"),
  imageUrl: image,
});

// الأدمن بيراجع ويوثّق، وصاحب النشاط بيشغّل ويوقّف
export const activityActionSchema = z.object({
  active: z.boolean().optional(),
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  verified: z.boolean().optional(),
  featured: z.boolean().optional(),
});

// فلاتر صفحة الأنشطة من الـ query string: أي قيمة غلط بتتجاهل بدل ما تكسر الصفحة
export const DURATION_BUCKETS = ["short", "medium", "long"] as const;
export const ACTIVITY_SORTS = ["featured", "cheap", "expensive"] as const;

const toArray = (value: unknown): string[] => (Array.isArray(value) ? value : value ? [String(value)] : []).map((v) => String(v).trim()).filter(Boolean);
const first = (value: unknown) => toArray(value)[0];
const only = <T extends readonly string[]>(allowed: T) => z.preprocess((v) => toArray(v).filter((x) => (allowed as readonly string[]).includes(x)), z.array(z.enum(allowed)));
const flag = z.preprocess((v) => first(v) === "1", z.boolean());
const amount = z.preprocess((v) => Number(first(v)) || undefined, z.number().positive().optional());

export const activityFiltersSchema = z.object({
  category: z.preprocess(first, z.enum(ACTIVITY_CATEGORIES).optional()).catch(undefined),
  location: z.preprocess(toArray, z.array(z.string().max(60))),
  governorate: z.preprocess(toArray, z.array(z.string().max(60))),
  city: z.preprocess(toArray, z.array(z.string().max(60))),
  zone: z.preprocess(toArray, z.array(z.string().max(60))),
  village: z.preprocess(toArray, z.array(z.string().max(60))),
  phase: z.preprocess(toArray, z.array(z.string().max(60))),
  minPrice: amount,
  maxPrice: amount,
  unit: only(PRICE_UNITS),
  duration: only(DURATION_BUCKETS),
  captain: flag,
  lifeJackets: flag,
  verified: flag,
  sort: z.preprocess((v) => first(v), z.enum(ACTIVITY_SORTS)).catch("featured"),
});
