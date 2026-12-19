// خصومات الحجز (مش مرتبطة بسعر الليلة، فبعيدة عن الـ listings)

// كود الخصم بيتحسب على الإجمالي
export const promoDiscount = (total: number, promo: { type: "percent" | "amount"; value: number }) =>
  Math.min(total, promo.type === "percent" ? Math.round((total * promo.value) / 100) : promo.value);

// خصم الشركات على إجمالي الحجز
export const partnerCut = (total: number, percent = 0) => Math.round((total * percent) / 100);
