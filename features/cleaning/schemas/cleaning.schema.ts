import { z } from "zod";

// تقرير التنظيف: ملاحظات على الغرف وصور مرفوعة من الموقع نفسه
export const cleaningReportSchema = z.object({
  notes: z.string().trim().max(500, "الملاحظات أقصاها 500 حرف").optional(),
  photos: z.array(z.string().regex(/^\/api\/uploads\/[\w-]+$/, "صورة غير صحيحة")).max(10, "أقصى عدد صور 10").default([]),
  checkedRules: z.array(z.string().trim().min(1).max(500)).max(100).default([]),
});
