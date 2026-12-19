import { z } from "zod";

const optionalDate = z.iso.date().or(z.literal("")).optional();

export const promoSchema = z
  .object({
    code: z.string().trim().regex(/^[A-Za-z0-9]{3,20}$/, "الكود حروف إنجليزي وأرقام من 3 لـ 20"),
    type: z.enum(["percent", "amount"]),
    value: z.number({ error: "اكتب قيمة الخصم" }).positive("القيمة لازم تكون أكبر من صفر").max(1_000_000),
    from: optionalDate,
    to: optionalDate,
    maxUses: z.number().int().min(1).max(100000).optional(),
    minNights: z.number().int().min(1).max(365).optional(),
  })
  .refine((p) => p.type !== "percent" || p.value <= 90, { path: ["value"], message: "أقصى نسبة 90٪" })
  .refine((p) => !p.from || !p.to || p.to >= p.from, { path: ["to"], message: "النهاية قبل البداية" });
