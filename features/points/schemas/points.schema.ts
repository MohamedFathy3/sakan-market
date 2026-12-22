import { z } from "zod";
import { PROMOTION_COSTS } from "../config/costs";

// الأدمن بيزود (أو بيخصم) نقاط لمالك، ومعاها سبب اختياري بيظهر في السجل
export const grantPointsSchema = z.object({
  amount: z.number({ error: "اكتب عدد النقاط" }).int("عدد صحيح بس").min(-100_000).max(100_000).refine((n) => n !== 0, "اكتب رقم غير الصفر"),
  reason: z.string().trim().max(120, "السبب أقصاه 120 حرف").optional(),
});

// المالك بيميّز وحدته من رصيده
export const promoteSchema = z.object({ kind: z.enum(Object.keys(PROMOTION_COSTS) as [keyof typeof PROMOTION_COSTS, ...(keyof typeof PROMOTION_COSTS)[]]) });
