import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("إيميل غير صحيح"),
  password: z.string().min(6, "كلمة المرور 6 حروف على الأقل"),
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "الاسم قصير").max(60),
  phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح"),
  role: z.enum(["company", "owner", "sales", "broker"]), // الأدمن مينفعش يتسجل من برة
});

// الرقم القومي المصري: ١٤ رقم، أوله ٢ أو ٣ (القرن)، وبعده تاريخ الميلاد وكود المحافظة
const GOVERNORATE_CODES = ["01", "02", "03", "04", "11", "12", "13", "14", "15", "16", "17", "18", "19", "21", "22", "23", "24", "25", "26", "27", "28", "29", "31", "32", "33", "34", "35", "88"];
export function nationalIdProblem(id: string) {
  if (!/^\d{14}$/.test(id)) return "الرقم القومي ١٤ رقم";
  if (id[0] !== "2" && id[0] !== "3") return "الرقم القومي لازم يبدأ بـ ٢ أو ٣";
  const year = (id[0] === "2" ? 1900 : 2000) + Number(id.slice(1, 3));
  const month = Number(id.slice(3, 5));
  const day = Number(id.slice(5, 7));
  const birth = new Date(Date.UTC(year, month - 1, day));
  if (birth.getUTCMonth() !== month - 1 || birth.getUTCDate() !== day || birth > new Date()) return "تاريخ الميلاد في الرقم القومي مش صحيح";
  if (!GOVERNORATE_CODES.includes(id.slice(7, 9))) return "كود المحافظة في الرقم القومي مش صحيح";
  return "";
}
const toLatinDigits = (value: unknown) => String(value ?? "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/\s+/g, "");
export const nationalIdSchema = z.preprocess(toLatinDigits, z.string().superRefine((id, ctx) => {
  const problem = nationalIdProblem(id);
  if (problem) ctx.addIssue({ code: "custom", message: problem });
}));
// التسجيل من الموقع: البيانات + الرقم القومي (الصور بتتبعت كملفات مع الطلب)
export const publicRegisterSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير").max(60),
  email: z.email("إيميل غير صحيح"),
  phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح"),
  password: z.string().min(6, "كلمة المرور 6 حروف على الأقل"),
  role: z.enum(["company", "owner", "sales", "broker"]),
  nationalId: nationalIdSchema,
});
export const identityReviewSchema = z.object({ status: z.enum(["verified", "rejected"]), note: z.string().trim().max(200).optional() });

// الأدمن بس هو اللي بيحدد خصم الشركة (من شاشة المستخدمين)، مش من التسجيل العام
export const discountSchema = z.object({ discount: z.number({ error: "اكتب النسبة" }).min(0, "من صفر").max(50, "أقصى خصم 50٪") });
export const createUserSchema = registerSchema.extend({ role: z.enum(["company", "owner", "sales", "cleaner", "super_sales", "broker"]), discount: discountSchema.shape.discount.optional() });

export type LoginDto = z.infer<typeof loginSchema>;
export type RegisterDto = z.infer<typeof registerSchema>;
export type PublicRegisterDto = z.infer<typeof publicRegisterSchema>;
export type CreateUserDto = z.infer<typeof createUserSchema>;
