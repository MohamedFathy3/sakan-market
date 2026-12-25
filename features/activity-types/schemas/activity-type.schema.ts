import { z } from "zod";

export const activityTypeSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسم النوع").max(40, "الاسم طويل، خليه أقصر"),
});
