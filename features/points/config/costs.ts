// تكلفة التمييز بالنقاط (بتتخصم من رصيد المالك مرة واحدة عند التفعيل)
export const PROMOTION_COSTS = { featured: 100, elite: 250 } as const;
export type PromotionKind = keyof typeof PROMOTION_COSTS;

export const PROMOTION_LABELS: Record<PromotionKind, string> = { featured: "مميزة", elite: "Elite" };
