import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { siteConfig } from "@/config/site";

const columns = [
  { title: "Navigation", links: [["الرئيسية", "/"], ["كل الإعلانات", "/listings"], ["للإيجار", "/listings?purpose=rent"], ["للبيع", "/listings?purpose=sale"]] },
  { title: "Quick Links", links: [["من نحن", "/about"], ["دخول", "/login"], ["إنشاء حساب", "/register"], ["أضف وحدتك", "/register"]] },
];

export function Footer() {
  return <footer className="reference-footer bg-navy text-white"><div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1.2fr]"><div className="grid content-start justify-items-start gap-4"><Logo full /><p className="max-w-xs text-sm leading-7 text-white/60">{siteConfig.description}</p><p className="text-xs leading-6 text-white/45">نساعدك تلاقي مكانك المناسب بسهولة وأمان.</p><div className="text-sm text-white/60">☎ 0100 000 0000<br />✉ hello@sakanmarket.com</div></div>{columns.map((column) => <nav key={column.title} aria-label={column.title} className="grid content-start gap-3 text-sm"><p className="mb-1 font-extrabold text-white">{column.title}</p>{column.links.map(([label, href]) => <Link key={href} href={href} className="text-white/55 transition hover:text-accent">{label}</Link>)}</nav>)}<div className="grid content-start gap-3"><p className="font-extrabold text-white">Newsletter</p><p className="text-sm leading-6 text-white/55">اشترك ليصلك كل جديد من الوحدات والنصائح العقارية.</p><div className="flex overflow-hidden rounded-sm border border-white/10 bg-white/5"><input aria-label="البريد الإلكتروني" placeholder="بريدك الإلكتروني" className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs text-white outline-none placeholder:text-white/35" /><button className="bg-primary px-3 text-xs font-bold">اشترك</button></div></div></div><div className="border-t border-white/10"><div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 text-xs text-white/40"><span>© {new Date().getFullYear()} {siteConfig.name}. كل الحقوق محفوظة.</span><span className="tracking-[.4em]">f　𝕏　in　◎</span></div></div></footer>;
}
