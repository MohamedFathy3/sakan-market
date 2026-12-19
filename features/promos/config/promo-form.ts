import type { FieldConfig } from "@/components/forms/generic-form";
import type { CreatePromoDto } from "../types/promo.types";

export const promoFields: FieldConfig<CreatePromoDto>[] = [
  { name: "code", label: "الكود (إنجليزي)" },
  { name: "type", label: "نوع الخصم", type: "select", options: [{ value: "percent", label: "نسبة ٪" }, { value: "amount", label: "مبلغ بالجنيه" }] },
  { name: "value", label: "قيمة الخصم", type: "number" },
  { name: "maxUses", label: "أقصى عدد استخدام (اختياري)", type: "number" },
  { name: "from", label: "من تاريخ (اختياري)", type: "date" },
  { name: "to", label: "إلى تاريخ (اختياري)", type: "date" },
  { name: "minNights", label: "أقل عدد ليالي (اختياري)", type: "number" },
];
