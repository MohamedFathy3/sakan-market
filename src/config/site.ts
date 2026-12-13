import { env } from "./env";

export const siteConfig = {
  name: env.SITE_NAME,
  url: env.SITE_URL.replace(/\/$/, ""),
  description: env.SITE_DESCRIPTION,
  logoUrl: env.LOGO_URL,
  ogImageUrl: env.OG_IMAGE_URL,
  heroImageUrl: env.HERO_IMAGE_URL,
  primaryColor: env.PRIMARY_COLOR,
  accentColor: env.ACCENT_COLOR,
  font: env.FONT,
  watermark: { enabled: env.WATERMARK_ENABLED === "true", url: env.WATERMARK_URL },
} as const;
