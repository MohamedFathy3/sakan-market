import type { ReactNode } from "react";
import { PromoFloat } from "@/features/banners/components/promo-float";
import { ScrollEffects } from "@/components/scroll-effects";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsappFloat } from "@/components/whatsapp-float";
import { siteConfig } from "@/config/site";

// whatsapp: لينك خاص بالصفحة، وإلا رقم الموقع من .env
export function SiteShell({ children, whatsapp }: { children: ReactNode; whatsapp?: string }) {
  const phone = siteConfig.contact.phone;
  const href = whatsapp ?? (phone ? `https://wa.me/2${phone}` : "");
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <ScrollEffects />
      <PromoFloat />
      {href && <WhatsappFloat href={href} />}
    </>
  );
}
