import { z } from "zod";

export const citySchema = z.object({
  name: z.string().trim().min(2, "اسم المدينة قصير").max(60, "اسم المدينة طويل"),
});
