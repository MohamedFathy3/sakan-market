import "@fontsource/alexandria/400.css";
import "@fontsource/alexandria/500.css";
import "@fontsource/alexandria/700.css";
import "@fontsource/alexandria/800.css";
import "@fontsource/cairo/400.css";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "@fontsource/tajawal/400.css";
import "@fontsource/tajawal/500.css";
import "@fontsource/tajawal/700.css";
import "./globals.css";
import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { AuthProvider } from "@/features/auth/context/auth-context";
import { QueryProvider } from "@/providers/query-provider";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.name, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  openGraph: {
    siteName: siteConfig.name,
    locale: "ar_EG",
    type: "website",
    images: siteConfig.ogImageUrl ? [siteConfig.ogImageUrl] : undefined,
  },
};

const theme = {
  "--primary": siteConfig.primaryColor,
  "--accent": siteConfig.accentColor,
  "--font-app": { alexandria: "Alexandria", cairo: "Cairo", tajawal: "Tajawal" }[siteConfig.font],
} as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" style={theme}>
      <body>
        <div className="preloader" aria-hidden><span /></div>
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
