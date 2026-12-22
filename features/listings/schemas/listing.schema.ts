import { LIST_SEPARATORS } from "../domain/listing-search-params";
import { z } from "zod";
import { splitLines } from "@/lib/text";

const imageUrl = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\//.test(v) || /^\/(art|photos|images)\/[\w.-]+$/.test(v) || /^\/api\/uploads\/[\w-]+$/.test(v) || v === "/placeholder.svg", "اكتب لينك يبدأ بـ http أو سيبه فاضي");


// "الاسم | السعر": بدون سعر = مجانية
export const parseServices = (value?: string) =>
  splitLines(value).map((line) => {
    const [name, price] = line.split("|").map((part) => part.trim());
    return { name, price: price ? Number(price) : undefined };
  });

// أول صورة هي صورة الغلاف
export const coverImage = (dto: { gallery?: string; imageUrl: string }) => splitLines(dto.gallery)[0] ?? (dto.imageUrl || "/placeholder.svg");

const choice = <const T extends [string, ...string[]]>(values: T) => z.enum(values).or(z.literal("")).optional();
const place = z.string().trim().max(60).optional();
const lines = (max: number) => z.string().max(1500).refine((v) => splitLines(v).length <= max, `أقصى عدد سطور ${max}`).optional();
const money = z.number().positive("السعر لازم يكون أكبر من صفر").max(1_000_000_000);

export const listingSchema = z.object({
  title: z.string().trim().min(5, "العنوان قصير").max(120),
  description: z.string().trim().min(10, "الوصف قصير").max(3000),
  purpose: z.enum(["sale", "rent"]),
  type: z.enum(["chalet", "apartment", "villa", "studio", "shop", "office", "clinic"], { error: "اختار نوع الوحدة" }),
  // السعر بيتحدد من تاب الأسعار، فمش مطلوب وقت إنشاء الوحدة
  price: z.number().positive("السعر لازم يكون أكبر من صفر").optional(),
  // الموقع: المحافظة ← المدينة ← المنطقة ← القرية ← المرحلة
  governorate: place,
  city: z.string().trim().min(2, "اختار المكان من القايمة").max(60),
  zone: place,
  village: place,
  phase: place,
  rooms: z.number({ error: "اكتب عدد الغرف" }).int().min(0).max(50),
  bathrooms: z.number({ error: "اكتب عدد الحمامات" }).int().min(0).max(30),
  garages: z.number({ error: "اكتب عدد الجراجات" }).int().min(0).max(20),
  area: z.number({ error: "اكتب المساحة" }).positive("المساحة لازم تكون أكبر من صفر"),
  imageUrl,
  gallery: z
    .string()
    .max(3000)
    .refine((v) => splitLines(v).every((line) => imageUrl.safeParse(line).success), "كل سطر لازم يكون لينك صورة يبدأ بـ http")
    .optional(),
  guests: z.number().int().min(1, "على الأقل فرد واحد").max(100).optional(),
  amenities: z.string().max(1000).optional(),
  // قواعد البيت ولوائح التنظيف: سطر لكل قاعدة
  // كود الوحدة: بيتولد في الفورم وبيتحفظ في الباك اند الوهمي، ولو الباك الحقيقي ما عندوش الحقل بيتجاهله
  code: z.string().trim().toUpperCase().max(20).regex(/^[A-Z0-9-]*$/, "الكود حروف إنجليزي وأرقام وشرطة بس").optional(),
  houseRules: lines(30),
  cleaningRules: lines(30),
  // خدمة في كل سطر: "الاسم" أو "الاسم | السعر" لو مدفوعة
  services: z
    .string()
    .max(1500)
    .refine((v) => splitLines(v).length <= 20, "أقصى عدد خدمات 20")
    .refine((v) => splitLines(v).every((l) => l.split("|")[0].trim().length >= 2 && l.split("|")[0].trim().length <= 60), "اسم الخدمة من 2 لـ 60 حرف")
    .refine((v) => splitLines(v).every((l) => !l.includes("|") || /^\d{1,9}$/.test(l.split("|")[1].trim())), "السعر بعد | لازم يكون رقم، مثال: تنظيف يومي | 300")
    .optional(),
  // تفاصيل البيع (كلها اختيارية)، والفرش للبيع والإيجار
  ownership: choice(["primary", "resale"]),
  completion: choice(["ready", "offplan"]),
  finishing: choice(["finished", "semi", "none"]),
  furnished: choice(["yes", "no"]),
  usage: choice(["residential", "commercial"]), // استخدام العقار: سكني أو تجاري
  rentPeriod: choice(["daily", "monthly", "both"]), // للإيجار بس، وغير المفروش monthly بس
  payment: choice(["cash", "installment", "both"]),
  downPayment: money.optional(),
});

// تعديلات الأدمن: الحالة والتمييز
export const moderationSchema = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  featured: z.boolean().optional(),
  elite: z.boolean().optional(),
});

export const BADGES = ["عرض خاص", "متاح الآن", "جديد", "الأكثر طلباً"] as const;

const rate = z.object({ week: money.optional(), weekend: money.optional() });

export const pricingSchema = z.object({
  weekend: money.optional(),
  monthly: money.optional(), // سعر الإيجار الشهري
  months: z.record(z.string().regex(/^(1[0-2]|[1-9])$/), rate),
  occasions: z
    .array(z.object({ id: z.string().max(40), name: z.string().trim().min(2).max(40), from: z.iso.date(), to: z.iso.date(), price: money }).refine((o) => o.to >= o.from, "تاريخ النهاية قبل البداية"))
    .max(30),
});

export const PAY_METHODS = ["كاش عند الوصول", "إنستاباي", "محفظة موبايل", "تحويل بنكي"] as const;
// نصوص جاهزة تتحط في خانة الإلغاء وتتعدل
export const CANCEL_PRESETS = {
  مرنة: "استرداد العربون كامل لو الإلغاء قبل الوصول بـ 24 ساعة.",
  متوسطة: "استرداد العربون كامل لو الإلغاء قبل الوصول بـ 7 أيام، وبعدها نصه.",
  صارمة: "العربون مش بيرجع بعد تأكيد الحجز.",
} as const;
export const HOLD_HOURS = [1,3,6, 12, 24, 48, 0] as const;

const count = (max: number) => z.number().int().min(1).max(max);
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "الميعاد غير صحيح").or(z.literal(""));

export const rulesSchema = z.object({
  // أقل عدد ليالي حسب يوم الوصول (0 = الأحد)
  minByDay: z.array(count(60).nullable()).length(7).optional(),
  maxNights: count(365).optional(),
  noticeDays: z.number().int().min(0).max(60).optional(),
});

const account = z.string().trim().max(120);

export const paymentSchema = z
  .object({
    depositType: z.enum(["percent", "amount"]),
    deposit: z.number().min(0).max(1_000_000_000),
    holdHours: z.number().int().min(0).max(72),
    balanceDays: z.number().int().min(0).max(60), // 0 = عند الوصول
    insuranceType: z.enum(["none", "night", "amount"]),
    insurance: z.number().min(0).max(1_000_000_000),
    methods: z.array(z.enum(PAY_METHODS)).max(PAY_METHODS.length),
    instapay: account,
    wallet: account,
    bank: account,
    cancellation: z.string().trim().max(500),
  })
  .refine((v) => v.depositType === "amount" || v.deposit <= 100, "نسبة العربون مينفعش تعدي 100٪");

// مصاريف الوحدة: بند وسعره (زي الكهربا أو نضافة الخروج)
export const expensesSchema = z.array(z.object({
  name: z.string().trim().min(2, "اكتب اسم البند").max(60, "اسم البند طويل"),
  price: z.number({ error: "اكتب سعر البند" }).positive("سعر البند لازم يكون أكبر من صفر").max(1_000_000),
})).max(20, "أقصى حاجة ٢٠ بند");
// حاجات مش داخلة في سعر الوحدة: بند بس من غير سعر
export const excludedSchema = z.array(z.string().trim().min(2, "اكتب البند").max(80, "البند طويل")).max(20, "أقصى حاجة ٢٠ بند");
export const staySchema = z.object({ checkInTime: time, checkOutTime: time, rules: z.array(z.string().trim().min(2).max(120)).max(20), agree: z.boolean() });


// إعدادات الوحدة اللي صاحبها بيتحكم فيها من غير مراجعة جديدة
export const settingsSchema = z.object({
  hidden: z.boolean().optional(),
  badge: z.enum(BADGES).or(z.literal("")).optional(),
  price: money.optional(),
  pricing: pricingSchema.optional(),
  blocked: z.array(z.iso.date()).max(1000).optional(),
  minNights: z.number().int().min(1, "على الأقل ليلة").max(60).optional(),
  minMonths: z.number().int().min(1, "على الأقل شهر").max(36, "أقصى حاجة ٣٦ شهر").optional(), // أقل مدة للإيجار الشهري
  commission: z.number().min(0).max(50, "أقصى عمولة 50٪").optional(),
  rules: rulesSchema.optional(),
  terms: paymentSchema.optional(),
  stay: staySchema.optional(),
  expenses: expensesSchema.optional(),
  excluded: excludedSchema.optional(),
  contactPhone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح").optional(),
});

// فلاتر البحث: بتتقرا من الـ query string، وأي قيمة غلط بتتجاهل بدل ما الصفحة تقع
const text = z.string().trim().transform((v) => v || undefined).optional().catch(undefined);
const positive = z.coerce.number().positive().optional().catch(undefined);
const date = z.iso.date().optional().catch(undefined);

// كذا قيمة في متغير واحد: type=chalet,villa
const list = <T extends string>(separator: string, allowed?: readonly T[]) =>
  z.string().max(500).transform((value) => {
    const items = [...new Set(value.split(separator).map((item) => item.trim()).filter(Boolean))] as T[];
    const valid = allowed ? items.filter((item) => allowed.includes(item)) : items;
    return valid.length ? valid : undefined;
  }).optional().catch(undefined);
const upTo = (max: number) => z.coerce.number().int().min(1).max(max).optional().catch(undefined);

// آخر رقم معناه "أو أكتر"
export const MAX_ROOMS = 5;
export const MAX_BATHROOMS = 4;

export const listingFiltersSchema = z
  .object({
    q: text,
    city: text,
    phase: text,
    purpose: z.enum(["sale", "rent"]).optional().catch(undefined),
    type: list(LIST_SEPARATORS.type, ["chalet", "apartment", "villa", "studio", "shop", "office", "clinic"] as const),
    minPrice: positive,
    maxPrice: positive,
    rooms: upTo(MAX_ROOMS),
    bathrooms: upTo(MAX_BATHROOMS),
    amenity: list(LIST_SEPARATORS.amenity),
    availability: list(LIST_SEPARATORS.availability, ["exact", "flex"] as const),
    guests: positive,
    checkIn: date,
    checkOut: date,
  })
  // التاريخين لازم يبقوا مع بعض والمغادرة بعد الوصول
  .transform((f) => (f.checkIn && f.checkOut && f.checkOut > f.checkIn ? f : { ...f, checkIn: undefined, checkOut: undefined }));

export const parseListingFilters = (params: Record<string, string | string[] | undefined>) =>
  listingFiltersSchema.parse(Object.fromEntries(Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? undefined : value])));
