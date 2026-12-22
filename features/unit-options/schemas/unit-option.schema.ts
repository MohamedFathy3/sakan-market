import { z } from "zod";
import { UNIT_OPTION_TYPES } from "../types/unit-option.types";

export const unitOptionSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسم الخيار").max(100, "الاسم طويل"),
  type: z.enum(UNIT_OPTION_TYPES),
  price: z.number().positive("السعر لازم يكون أكبر من صفر").optional(),
  free: z.boolean().optional(), // خدمة مجانية: من غير سعر
}).superRefine((option, context) => {
  if (option.type === "service" && !option.free && option.price === undefined) {
    context.addIssue({ code: "custom", path: ["price"], message: "اكتب سعر الخدمة، أو علّم إنها من غير رسوم" });
  }
  if (option.type !== "service" && option.price !== undefined && !option.free) {
    context.addIssue({ code: "custom", path: ["price"], message: "السعر متاح للخدمات فقط" });
  }
});
