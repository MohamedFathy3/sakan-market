import { z } from "zod";

const optionalUrl = z.union([z.url(), z.literal("")]).default("");

const schema = z.object({
  SITE_NAME: z.string().min(1).default("Luxlane"),
  SITE_URL: z.url().default("http://localhost:3000"),
  SITE_DESCRIPTION: z.string().default("بيع وإيجار الوحدات والعقارات"),
  LOGO_URL: z.string().default("/brand/luxlane-logo.png"),
  OG_IMAGE_URL: optionalUrl,
  PRIMARY_COLOR: z.string().regex(/^#[0-9a-fA-F]{6}$/, "لون بصيغة #rrggbb").default("#1d4a6e"),
  ACCENT_COLOR: z.string().regex(/^#[0-9a-fA-F]{6}$/, "لون بصيغة #rrggbb").default("#d9b76a"),
  FONT: z.enum(["alexandria", "cairo", "tajawal"]).default("alexandria"),
  WATERMARK_ENABLED: z.enum(["true", "false"]).default("true"),
  WATERMARK_URL: z.string().default(""),
  HERO_IMAGE_URL: optionalUrl,
  HERO_VIDEO_URL: z.string().default(""), // لينك كامل أو مسار زي /videos/hero.mp4
  API_URL: optionalUrl,
  CONTACT_PHONE: z.string().default("01093941941"),
  CONTACT_EMAIL: z.string().default(""),
  CONTACT_ADDRESS: z.string().default(""),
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
  HERO_VIDEO_URL: clean(process.env.NEXT_PUBLIC_HERO_VIDEO_URL),
  API_URL: clean(process.env.NEXT_PUBLIC_API_URL),
  CONTACT_PHONE: clean(process.env.NEXT_PUBLIC_CONTACT_PHONE),
  CONTACT_EMAIL: clean(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
  CONTACT_ADDRESS: clean(process.env.NEXT_PUBLIC_CONTACT_ADDRESS),
});
