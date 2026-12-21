import { z } from "zod";
import { UNIT_OPTION_TYPES } from "../types/unit-option.types";

export const unitOptionSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسم الخيار").max(100, "الاسم طويل"),
  type: z.enum(UNIT_OPTION_TYPES),
  price: z.number().positive("السعر لازم يكون أكبر من صفر").optional(),
}).superRefine((option, context) => {
  if (option.type !== "service" && option.price !== undefined) {
    context.addIssue({ code: "custom", path: ["price"], message: "السعر متاح للخدمات فقط" });
  }
});
