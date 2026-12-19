import Link from "next/link";
import type { ReactNode } from "react";

// رأس موحد للصفحات الداخلية
export function PageBanner({ title, crumbs = [], image = "/images/hero-villa.jpg", children }: {
  title: string;
  crumbs?: { label: string; href?: string }[];
  image?: string;
  children?: ReactNode;
}) {
  return (
    <header className="page-banner" style={{ backgroundImage: `url(${JSON.stringify(image)})` }}>
      <div className="wrap page-banner-inner">
        <nav aria-label="مسار الصفحة">
          <Link href="/">الرئيسية</Link>
          {crumbs.map((crumb) => (
            <span key={crumb.label}>{crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}</span>
          ))}
        </nav>
        <h1>{title}</h1>
        {children}
      </div>
    </header>
  );
}
