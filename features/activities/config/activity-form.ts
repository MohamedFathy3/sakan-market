import type { FieldConfig } from "@/components/forms/generic-form";
import { describeLocation, locationChoices } from "@/features/locations/domain/location-choices";
import { LOCATION_LEVELS, type LocationOption } from "@/features/locations/types/location.types";
import type { ActivityType } from "@/features/activity-types/types/activity-type.types";
import { PRICE_UNITS } from "../schemas/activity.schema";
import { UNIT_LABELS, type CreateActivityDto } from "../types/activity.types";

const yesNo = [{ value: "yes", label: "أيوه" }, { value: "no", label: "لأ" }];

// types: الأنواع اللي تظهر في خانة «النوع» (من «أنواع الأنشطة»)
export const activityFieldsFor = (locations: LocationOption[], types: Pick<ActivityType, "id" | "name">[]): FieldConfig<CreateActivityDto>[] => [
  { section: "عن النشاط", name: "title", label: "اسم النشاط" },
  { section: "عن النشاط", name: "category", label: "النوع", type: "select", options: types.map((t) => ({ value: t.id, label: t.name })) },
  {
    section: "المكان والتواصل", name: "location", label: "المكان", type: "lookup", wide: true,
    lookup: {
      fills: [...LOCATION_LEVELS, "location"],
      // اسم المكان المختار بيتحفظ في location عشان يظهر على الكارت
      choices: locationChoices(locations, { wholeArea: true }).map((c) => ({ ...c, values: { ...c.values, location: c.label } })),
      summary: (v) => (v.location?.startsWith("كل ") ? `${describeLocation(v)} • ${v.location}` : describeLocation(v)),
      placeholder: "مثال: مارينا 5، هاسيندا باي، مراسي",
      empty: "المكان ده مش موجود. الأدمن يقدر يضيفه من «مواقع الوحدات».",
    },
  },
  { section: "المكان والتواصل", name: "contactPhone", label: "رقم التواصل (اتصال وواتساب)", type: "tel" },
  { section: "السعر والمدة", name: "price", label: "السعر (جنيه)", type: "number" },
  { section: "السعر والمدة", name: "priceUnit", label: "السعر لـ", type: "select", options: PRICE_UNITS.map((value) => ({ value, label: UNIT_LABELS[value] })) },
  { section: "السعر والمدة", name: "durationMinutes", label: "المدة (دقيقة)", type: "number" },
  { section: "السعر والمدة", name: "maxPeople", label: "أقصى عدد أفراد (اختياري)", type: "number" },
  { section: "الأمان", name: "captain", label: "معاهم كابتن أو مدرب؟", type: "select", options: yesNo },
  { section: "الأمان", name: "lifeJackets", label: "سترات نجاة متوفرة؟", type: "select", options: yesNo },
  { section: "الصورة والوصف", name: "imageUrl", label: "صورة النشاط", type: "photo", wide: true },
  { section: "الصورة والوصف", name: "description", label: "الوصف", type: "textarea", wide: true },
];

export const blankActivity = { title: "", description: "", category: "", location: "", governorate: "", city: "", zone: "", village: "", phase: "", contactPhone: "", priceUnit: "person", captain: "yes", lifeJackets: "yes", imageUrl: "" } as const;

export const statusClass = { pending: "status-pending", approved: "status-approved", rejected: "status-rejected" };
