import { z } from "zod";

const optionalUrl = z.union([z.url(), z.literal("")]).default("");

const schema = z.object({
  SITE_NAME: z.string().min(1).default("Luxlane"),
  SITE_URL: z.url().default("http://localhost:3000"),
  SITE_DESCRIPTION: z.string().default("بيع وإيجار الوحدات والعقارات"),
  LOGO_URL: z.string().default("/brand/logo.png"),
  OG_IMAGE_URL: optionalUrl,
  PRIMARY_COLOR: z.string().regex(/^#[0-9a-fA-F]{6}$/, "لون بصيغة #rrggbb").default("#1b4266"),
  ACCENT_COLOR: z.string().regex(/^#[0-9a-fA-F]{6}$/, "لون بصيغة #rrggbb").default("#d9b36a"),
  FONT: z.enum(["cairo", "tajawal"]).default("tajawal"),
  WATERMARK_ENABLED: z.enum(["true", "false"]).default("true"),
  WATERMARK_URL: z.string().default("/brand/mark.png"),
  HERO_IMAGE_URL: optionalUrl,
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
  ACCENT_COLOR: clean(process.env.NEXT_PUBLIC_ACCENT_COLOR),
  FONT: clean(process.env.NEXT_PUBLIC_FONT),
  WATERMARK_ENABLED: clean(process.env.NEXT_PUBLIC_WATERMARK_ENABLED),
  WATERMARK_URL: clean(process.env.NEXT_PUBLIC_WATERMARK_URL),
  HERO_IMAGE_URL: clean(process.env.NEXT_PUBLIC_HERO_IMAGE_URL),
  API_URL: clean(process.env.NEXT_PUBLIC_API_URL),
});
