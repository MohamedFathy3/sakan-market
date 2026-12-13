export const siteConfig = {
  name: "Luxlane",
  description: "أجمل الوحدات في أفضل الأماكن — اختار بيتك بثقة.",
  heroImage: "/art/hero.svg",
  nav: [
    { label: "إيجار", href: "/listings?purpose=rent" },
    { label: "بيع", href: "/listings?purpose=sale" },
    { label: "مقالات", href: "#articles" },
    { label: "من نحن", href: "#partners" },
  ],
} as const;
