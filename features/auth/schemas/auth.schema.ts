import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("إيميل غير صحيح"),
  password: z.string().min(6, "كلمة المرور 6 حروف على الأقل"),
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "الاسم قصير").max(60),
  phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح"),
  role: z.enum(["company", "owner", "sales"]), // الأدمن مينفعش يتسجل من برة
});

// الأدمن بس هو اللي بيحدد خصم الشركة (من شاشة المستخدمين)، مش من التسجيل العام
export const discountSchema = z.object({ discount: z.number({ error: "اكتب النسبة" }).min(0, "من صفر").max(50, "أقصى خصم 50٪") });
export const createUserSchema = registerSchema.extend({ role: z.enum(["company", "owner", "sales", "cleaner"]), discount: discountSchema.shape.discount.optional() });

export type LoginDto = z.infer<typeof loginSchema>;
export type RegisterDto = z.infer<typeof registerSchema>;
export type CreateUserDto = z.infer<typeof createUserSchema>;
