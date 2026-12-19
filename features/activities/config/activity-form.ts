import type { FieldConfig } from "@/components/forms/generic-form";
import { ACTIVITY_CATEGORIES, PRICE_UNITS } from "../schemas/activity.schema";
import { CATEGORY_LABELS, UNIT_LABELS, type CreateActivityDto } from "../types/activity.types";

const yesNo = [{ value: "yes", label: "أيوه" }, { value: "no", label: "لأ" }];

export const activityFields: FieldConfig<CreateActivityDto>[] = [
  { name: "title", label: "اسم النشاط" },
  { name: "category", label: "النوع", type: "select", options: ACTIVITY_CATEGORIES.map((value) => ({ value, label: CATEGORY_LABELS[value] })) },
  { name: "location", label: "المكان (مارينا 5، هاسيندا باي...)" },
  { name: "contactPhone", label: "رقم التواصل (اتصال وواتساب)", type: "tel" },
  { name: "price", label: "السعر (جنيه)", type: "number" },
  { name: "priceUnit", label: "السعر لـ", type: "select", options: PRICE_UNITS.map((value) => ({ value, label: UNIT_LABELS[value] })) },
  { name: "durationMinutes", label: "المدة (دقيقة)", type: "number" },
  { name: "maxPeople", label: "أقصى عدد أفراد (اختياري)", type: "number" },
  { name: "captain", label: "معاهم كابتن أو مدرب؟", type: "select", options: yesNo },
  { name: "lifeJackets", label: "سترات نجاة متوفرة؟", type: "select", options: yesNo },
  { name: "imageUrl", label: "صورة النشاط", type: "photo", wide: true },
  { name: "description", label: "الوصف", type: "textarea", wide: true },
];

export const blankActivity = { title: "", description: "", category: "banana", location: "", contactPhone: "", priceUnit: "person", captain: "yes", lifeJackets: "yes", imageUrl: "" } as const;

export const statusClass = { pending: "status-pending", approved: "status-approved", rejected: "status-rejected" };
