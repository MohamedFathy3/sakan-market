import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("إيميل غير صحيح"),
  password: z.string().min(6, "كلمة المرور 6 حروف على الأقل"),
});

export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, "الاسم قصير").max(60),
  phone: z.string().regex(/^01[0125]\d{8}$/, "رقم موبايل مصري غير صحيح"),
  role: z.enum(["company", "owner", "marketer"]), // الأدمن مينفعش يتسجل من برة
});

export type LoginDto = z.infer<typeof loginSchema>;
export type RegisterDto = z.infer<typeof registerSchema>;
