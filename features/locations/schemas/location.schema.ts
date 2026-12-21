import { z } from "zod";
import { LOCATION_LEVELS } from "../types/location.types";

export const locationSchema = z.object({
  name: z.string().trim().min(2, "اكتب اسم الموقع").max(60, "الاسم طويل"),
  level: z.enum(LOCATION_LEVELS),
  parentId: z.string().optional(),
});
