import type { z } from "zod";
import type { promoSchema } from "../schemas/promo.schema";

export type CreatePromoDto = z.infer<typeof promoSchema>;

export interface Promo extends CreatePromoDto {
  id: string;
  ownerId?: string; // فاضي = كود الأدمن على كل الوحدات
  active: boolean;
  used: number;
}
