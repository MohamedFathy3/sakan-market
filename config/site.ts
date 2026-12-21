import { env } from "./env";

export const siteConfig = {
  name: env.SITE_NAME,
  url: env.SITE_URL.replace(/\/$/, ""),
  description: env.SITE_DESCRIPTION,
  logoUrl: env.LOGO_URL,
  ogImageUrl: env.OG_IMAGE_URL,
  heroImageUrl: env.HERO_IMAGE_URL,
  heroVideoUrl: env.HERO_VIDEO_URL,
  primaryColor: env.PRIMARY_COLOR,
  accentColor: env.ACCENT_COLOR,
  font: env.FONT,
  contact: { phone: env.CONTACT_PHONE, email: env.CONTACT_EMAIL, address: env.CONTACT_ADDRESS },
  nav: [
    { href: "/listings?purpose=rent", label: "إيجار" },
    { href: "/listings?purpose=sale", label: "بيع" },
    { href: "/activities", label: "أنشطة" },
    { href: "/finishing", label: "تشطيب" },
    { href: "/furnishing", label: "فرش" },
    { href: "/#articles", label: "مقالات" },
    { href: "/about", label: "من نحن" },
  ],
  watermark: { enabled: env.WATERMARK_ENABLED === "true", url: env.WATERMARK_URL },
} as const;
