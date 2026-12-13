import type { ReactNode } from "react";
import { Header } from "@/components/layout/header";
import { siteConfig } from "@/config/site";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl p-4 py-8">{children}</main>
      <footer className="border-t border-border p-6 text-center text-sm text-muted">{siteConfig.name}</footer>
    </>
  );
}
