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
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="grid content-start justify-items-start gap-4"><Logo full /><p className="max-w-xs text-sm leading-7 text-white/60">{siteConfig.description}</p><span className="text-xs text-white/40">نخلي اختيار بيتك أسهل وأجمل.</span></div>
        {columns.map((column) => <nav key={column.title} aria-label={column.title} className="grid content-start gap-3 text-sm"><p className="mb-1 font-extrabold text-accent">{column.title}</p>{column.links.map(([label, href]) => <Link key={href} href={href} className="text-white/60 transition hover:text-white">{label}</Link>)}</nav>)}
      </div>
      <p className="border-t border-white/10 p-5 text-center text-xs text-white/40">© {new Date().getFullYear()} {siteConfig.name}. كل الحقوق محفوظة.</p>
    </footer>
  );
}
