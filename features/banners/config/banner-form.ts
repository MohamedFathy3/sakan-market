import type { FieldConfig } from "@/components/forms/generic-form";
import { FLOAT_PAGE_LABELS, PLACEMENT_LABELS, type CreateBannerDto } from "../types/banner.types";

const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));

export const bannerFields: FieldConfig<CreateBannerDto>[] = [
  { name: "title", label: "عنوان الإعلان" },
  { name: "text", label: "سطر تحت العنوان (اختياري)" },
  { name: "placement", label: "مكان الظهور", type: "select", options: options(PLACEMENT_LABELS) },
  { name: "pages", label: "صفحات الإعلان العايم", type: "select", options: options(FLOAT_PAGE_LABELS) },
  { name: "from", label: "يبدأ يوم", type: "date" },
  { name: "to", label: "ينتهي يوم (فاضي = شهرين)", type: "date" },
  { name: "link", label: "رابط تفاصيل الوحدة (مثال: /listings/l1 — غيّر l1 لرقم الوحدة)", wide: true },
  { name: "image", label: "صورة الإعلان", type: "photo", wide: true },
];

export const emptyBanner = (): CreateBannerDto => ({ title: "", text: "", link: "/listings/l1", placement: "float", pages: "all", from: new Date().toISOString().slice(0, 10), to: "", image: "" });
