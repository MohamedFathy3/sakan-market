import type { FieldConfig } from "@/components/forms/generic-form";
import type { City } from "@/features/cities/types/city.types";
import type { CreateAreaDto } from "../types/area.types";

// الاختيارات بتيجي من المدن الحالية
export const areaFields = (cities: City[]): FieldConfig<CreateAreaDto>[] => [
  { name: "cityId", label: "المدينة", type: "select", options: [{ value: "", label: "اختار المدينة" }, ...cities.map((c) => ({ value: c.id, label: c.name }))] },
  { name: "name", label: "اسم المنطقة" },
];
