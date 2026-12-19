import { z } from "zod";

// تشغيل/إيقاف أي عنصر
export const toggleSchema = z.object({ active: z.boolean() });
