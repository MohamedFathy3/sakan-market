import { z } from "zod";
import { splitLines } from "@/lib/text";

const optionalDate = z.iso.date().or(z.literal("")).optional();
const safeLink = (v: string) => /^https?:\/\//.test(v) || /^\/(?!\/)/.test(v);

export const PLACEMENTS = ["home", "listings", "grid", "unit-top", "unit-side", "float"] as const;
export const FLOAT_PAGES = ["all", "home", "listings", "unit"] as const;

export const bannerSchema = z.object({
  title: z.string().trim().min(2, "اكتب عنوان").max(80),
  text: z.string().trim().max(160).optional(),
  image: z.string().max(3000).refine((v) => splitLines(v).length > 0 && splitLines(v).every((l) => /^(\/(images|api\/uploads)\/[\w.-]+|https:\/\/\S+)$/.test(l)), "ارفع صورة"),
  link: z.string().trim().max(300).refine(safeLink, "اللينك يبدأ بـ / أو http"),
  placement: z.enum(PLACEMENTS),
  pages: z.enum(FLOAT_PAGES), // للإعلان العايم بس
  from: z.iso.date("اختار تاريخ البداية"),
  to: optionalDate, // لو فاضي: شهرين من البداية
});
