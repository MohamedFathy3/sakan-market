import { z } from "zod";

export const areaSchema = z.object({
  name: z.string().trim().min(2, "اسم المنطقة قصير").max(60, "اسم المنطقة طويل"),
  cityId: z.string().min(1, "اختار المدينة"),
});
