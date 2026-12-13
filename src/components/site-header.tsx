"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  return <header className={`site-header ${isHome ? "site-header-home" : ""}`}><div className="container header-inner"><Link href="/" className="brand" aria-label="Luxlane Investing Together"><img className="luxlane-logo" src="/brand/luxlane-logo.png" alt="Luxlane Investing Together" /></Link><nav className="main-nav">{siteConfig.nav.map((item) => <Link key={item.href} href={item.href}>{item.label}</Link>)}</nav><div className="header-actions"><span className="language">عربي　⌄</span><Link href="#login" className="login-link">دخول</Link><Link href="/listings" className="header-cta">أضف وحدة</Link></div></div></header>;
}
