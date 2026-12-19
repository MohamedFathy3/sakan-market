import type { FieldConfig } from "@/components/forms/generic-form";
import type { CreateCityDto } from "../types/city.types";

export const cityFields: FieldConfig<CreateCityDto>[] = [{ name: "name", label: "اسم المدينة", wide: true }];
