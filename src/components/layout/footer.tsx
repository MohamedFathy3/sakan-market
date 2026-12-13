import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";

const columns = [
  { title: "تصفح", links: [["للإيجار", "/listings?purpose=rent"], ["للبيع", "/listings?purpose=sale"], ["كل الإعلانات", "/listings"]] },
  { title: "الحساب", links: [["دخول", "/login"], ["إنشاء حساب", "/register"]] },
  { title: "الموقع", links: [["من نحن", "/about"]] },
];

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="grid content-start justify-items-start gap-3">
          <Logo full />
          <p className="text-sm text-white/70">{siteConfig.description}</p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title} className="grid content-start gap-2 text-sm">
            <p className="font-bold text-accent">{column.title}</p>
            {column.links.map(([label, href]) => (
              <Link key={href} href={href} className="text-white/70 hover:text-accent">{label}</Link>
            ))}
          </nav>
        ))}
      </div>
      <p className="border-t border-white/10 p-4 text-center text-xs text-white/60">{siteConfig.name}</p>
    </footer>
  );
}
