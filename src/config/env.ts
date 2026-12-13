import { z } from "zod";

const optionalUrl = z.union([z.url(), z.literal("")]).default("");

const schema = z.object({
  SITE_NAME: z.string().min(1).default("سكن ماركت"),
  SITE_URL: z.url().default("http://localhost:3000"),
  SITE_DESCRIPTION: z.string().default("بيع وإيجار الوحدات والعقارات"),
  LOGO_URL: optionalUrl,
  OG_IMAGE_URL: optionalUrl,
  PRIMARY_COLOR: z.string().regex(/^#[0-9a-fA-F]{6}$/, "لون بصيغة #rrggbb").default("#0f766e"),
  FONT: z.enum(["cairo", "tajawal"]).default("cairo"),
  WATERMARK_ENABLED: z.enum(["true", "false"]).default("true"),
  WATERMARK_URL: optionalUrl,
  API_URL: optionalUrl,
});

// القيمة الفاضية في .env معناها "استخدم الافتراضي"
const clean = (v: string | undefined) => v || undefined;

// لازم كل متغير يتكتب صراحة عشان Next يحطه في كود المتصفح
export const env = schema.parse({
  SITE_NAME: clean(process.env.NEXT_PUBLIC_SITE_NAME),
  SITE_URL: clean(process.env.NEXT_PUBLIC_SITE_URL),
  SITE_DESCRIPTION: clean(process.env.NEXT_PUBLIC_SITE_DESCRIPTION),
  LOGO_URL: clean(process.env.NEXT_PUBLIC_LOGO_URL),
  OG_IMAGE_URL: clean(process.env.NEXT_PUBLIC_OG_IMAGE_URL),
  PRIMARY_COLOR: clean(process.env.NEXT_PUBLIC_PRIMARY_COLOR),
  FONT: clean(process.env.NEXT_PUBLIC_FONT),
  WATERMARK_ENABLED: clean(process.env.NEXT_PUBLIC_WATERMARK_ENABLED),
  WATERMARK_URL: clean(process.env.NEXT_PUBLIC_WATERMARK_URL),
  API_URL: clean(process.env.NEXT_PUBLIC_API_URL),
});
