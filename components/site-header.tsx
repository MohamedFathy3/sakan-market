"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";
import { useAuth } from "@/features/auth/context/auth-context";

const iconPaths = {
  rent: "M3.5 10.5 12 3.5l8.5 7M5.5 9.5V20h13V9.5M9.5 20v-5.5h5V20",
  sale: "m20.5 13-7.4 7.1a1.8 1.8 0 0 1-2.5 0L3.5 13a1.8 1.8 0 0 1 0-2.5L10.9 3h6.3a1.8 1.8 0 0 1 1.8 1.8v6.3a2.7 2.7 0 0 1-.8 1.9ZM15.5 7.5h.01",
  finishing: "m14.5 5.5 4 4M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20Zm8.8-12.8 4 4",
  furnishing: "M4 17.5v-4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4M6 11.5V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2.5m0 0V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2.5M4 17.5v2m16-2v2",
  articles: "M6 3.5h8l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 20V5a1.5 1.5 0 0 1 1.5-1.5ZM14 4v4h4m-10 5h6m-6 4h6",
  about: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-8v4m0-8h.01",
  login: "M10 17l5-5-5-5m5 5H3m9-8h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6",
  dashboard: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  add: "M12 5v14m-7-7h14",
  menu: "M4 6.5h16M4 12h16M4 17.5h16",
  close: "m6 6 12 12M18 6 6 18",
} as const;

type HeaderIconName = keyof typeof iconPaths;

function HeaderIcon({ name }: { name: HeaderIconName }) {
  return (
    <svg className="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={iconPaths[name]} />
    </svg>
  );
}

function navigationIcon(href: string): HeaderIconName {
  if (href.includes("purpose=rent")) return "rent";
  if (href.includes("purpose=sale")) return "sale";
  if (href.startsWith("/finishing")) return "finishing";
  if (href.startsWith("/furnishing")) return "furnishing";
  if (href.includes("articles")) return "articles";
  return "about";
}

export function SiteHeader() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { user, isLoading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header ${isHome ? "site-header-home" : ""} ${scrolled ? "is-scrolled" : ""}`}>
      <div className="wrap header-inner">
        <Logo />
        <nav id="site-navigation" className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="التنقل الرئيسي">
          {siteConfig.nav.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              <HeaderIcon name={navigationIcon(item.href)} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          {!isLoading && !user && <Link href="/login" className="login-link" aria-label="دخول"><HeaderIcon name="login" /><span>دخول</span></Link>}
          <Link href={user ? "/dashboard" : "/register"} className="header-cta">
            <HeaderIcon name={user ? "dashboard" : "add"} />
            <span>{user ? "لوحة التحكم" : "أضف وحدة"}</span>
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label={menuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={menuOpen}
            aria-controls="site-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <HeaderIcon name={menuOpen ? "close" : "menu"} />
          </button>
        </div>
      </div>
    </header>
  );
}
