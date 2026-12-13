import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luxlane — Find Your Place",
  description: "اكتشف وحدات مميزة للبيع والإيجار في أفضل الأماكن.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
