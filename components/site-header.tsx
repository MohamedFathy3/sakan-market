"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";
import { FavoritesLink } from "@/features/favorites/components/favorites-link";
import { useAuth } from "@/features/auth/context/auth-context";

const iconPaths = {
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

// أيقونات القائمة 3D (public/images/nav)
function navigationIcon(href: string) {
  if (href.includes("purpose=rent")) return "rent";
  if (href.includes("purpose=sale")) return "sale";
  if (href.startsWith("/activities")) return "activities";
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
              <img className="nav-icon" src={`/images/nav/${navigationIcon(item.href)}.webp`} alt="" width={36} height={36} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <FavoritesLink />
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
