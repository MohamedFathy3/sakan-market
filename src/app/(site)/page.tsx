import Link from "next/link";
import type { ReactNode } from "react";
import { ListingGrid } from "@/components/listings/listing-card";
import { SearchBar } from "@/components/listings/search-bar";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { getPublicListings } from "@/lib/server/listings";
import { cn } from "@/lib/utils";
import { TYPE_LABELS } from "@/types/listing";

export const dynamic = "force-dynamic";

function Section({ title, eyebrow, href, children }: { title: string; eyebrow?: string; href?: string; children: ReactNode }) {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-7 px-4 sm:gap-9">
      <div className="flex items-end justify-between gap-4">
        <div>
          {eyebrow && <p className="section-eyebrow">{eyebrow}</p>}
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">{title}</h2>
        </div>
        {href && <Link href={href} className="group hidden items-center gap-2 text-sm font-bold text-primary sm:flex">عرض الكل <span className="transition-transform group-hover:-translate-x-1">←</span></Link>}
      </div>
      {children}
    </section>
  );
}

const advantages = [
  { icon: "⌂", title: "اختيارات واسعة", text: "تصفح وحدات مختارة بعناية في أهم المناطق والمصايف." },
  { icon: "♢", title: "ثقة وأمان", text: "إعلانات واضحة وتفاصيل دقيقة تساعدك تختار بثقة." },
  { icon: "▣", title: "تواصل بسهولة", text: "وصل مباشرة بالمالك واحجز وحدتك من غير تعقيد." },
];

const articles = [
  { title: "إزاي تختار وحدتك المثالية؟", text: "خطوات بسيطة تساعدك تقارن بين الموقع والمساحة والسعر.", image: "/art/apartment.svg", tag: "نصائح عقارية" },
  { title: "أفضل أماكن المصيف في مصر", text: "اكتشف وجهات جديدة تناسب العائلة والاستثمار.", image: "/art/chalet.svg", tag: "أماكن مميزة" },
  { title: "استثمارك الأول في العقارات", text: "دليل سريع لفهم السوق واتخاذ قرار مناسب.", image: "/art/villa.svg", tag: "استثمار" },
];

export default async function HomePage() {
  const listings = await getPublicListings();
  const featured = listings.filter((l) => l.featured).slice(0, 3);
  const latest = listings.filter((l) => !featured.includes(l)).slice(0, 6);
  const cities = Object.entries(
    listings.reduce<Record<string, number>>((acc, l) => ({ ...acc, [l.city]: (acc[l.city] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div data-full className="home-page overflow-hidden pb-20">
      <section className="hero-shell relative isolate text-white">
        <div className="hero-glow" />
        <div className="mx-auto grid min-h-[610px] max-w-6xl items-center gap-12 px-4 pb-24 pt-16 sm:min-h-[650px] sm:grid-cols-[1.02fr_.98fr] sm:pb-28 sm:pt-20">
          <div className="relative z-10 grid max-w-xl gap-6 text-center sm:text-start">
            <span className="hero-kicker mx-auto sm:mx-0">بيتك الجديد أقرب مما تتخيل</span>
            <h1 className="text-4xl font-black leading-[1.2] tracking-tight sm:text-6xl">بيوت أجمل،<br /><span className="text-accent">حياة أهدى.</span></h1>
            <p className="max-w-lg text-base leading-8 text-white/75 sm:text-lg">{siteConfig.description} اكتشف وحدات مميزة للبيع والإيجار في أماكن تحبها.</p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
              <Link href="/listings" className={cn(buttonVariants(), "rounded-full bg-accent px-7 py-3 font-extrabold text-navy shadow-lg shadow-accent/20 hover:bg-accent/90")}>استكشف الوحدات</Link>
              <Link href="/register" className="rounded-full border border-white/25 px-7 py-3 font-bold text-white transition hover:border-accent hover:text-accent">أضف وحدتك</Link>
            </div>
            <div className="mt-3 flex items-center justify-center gap-7 text-sm text-white/65 sm:justify-start">
              <span><strong className="text-xl text-white">+{listings.length * 18}</strong> وحدة متاحة</span>
              <span><strong className="text-xl text-white">24/7</strong> دعم مستمر</span>
            </div>
          </div>
          <div className="hero-art relative mx-auto hidden w-full max-w-[530px] sm:block">
            <div className="hero-blob absolute inset-8" />
            <img src={siteConfig.heroImageUrl || "/art/hero.svg"} alt="وحدات سكنية مميزة" className="relative z-10 mx-auto w-full drop-shadow-2xl" />
            <div className="hero-float-card absolute bottom-4 start-0 z-20 rounded-2xl bg-white/95 p-4 text-navy shadow-2xl backdrop-blur sm:-start-5">
              <span className="mb-2 block text-xs font-bold text-primary">اختيار الأسبوع</span>
              <strong className="block text-sm">فيلا بإطلالة مميزة</strong>
              <span className="mt-1 block text-xs text-slate-500">الساحل الشمالي · 4 غرف</span>
            </div>
          </div>
        </div>
      </section>

      <div className="relative z-20 mx-auto -mt-14 max-w-5xl px-4">
        <div className="search-panel rounded-[1.6rem] p-4 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-primary">ابحث عن مكانك</p><h2 className="mt-1 text-xl font-extrabold text-navy">إيه اللي بتدور عليه؟</h2></div><span className="hidden text-3xl sm:block">⌕</span></div>
          <SearchBar />
        </div>
      </div>

      <div className="mt-20 grid gap-20 sm:mt-24 sm:gap-28">
        <Section title="كل اللي تحتاجه في مكان واحد" eyebrow="لماذا سكن ماركت؟">
          <div className="grid gap-4 md:grid-cols-3">
            {advantages.map((item) => <article key={item.title} className="advantage-card"><span className="advantage-icon">{item.icon}</span><h3 className="mt-5 text-lg font-extrabold text-navy">{item.title}</h3><p className="mt-2 text-sm leading-7 text-muted">{item.text}</p></article>)}
          </div>
        </Section>

        {featured.length > 0 && <Section title="وحدات مختارة ليك" eyebrow="إعلانات مميزة" href="/listings"><ListingGrid listings={featured} /></Section>}

        <Section title="اختار المكان اللي بتحبه" eyebrow="وجهات رائجة">
          <div className="city-grid">
            {cities.slice(0, 4).map(([city, count], index) => <Link key={city} href={`/listings?city=${encodeURIComponent(city)}`} className={cn("city-tile", `city-tile-${index + 1}`)}><span><strong>{city}</strong><small>{count} إعلان متاح</small></span><span className="city-arrow">↗</span></Link>)}
          </div>
        </Section>

        <section className="mx-auto w-full max-w-6xl px-4"><div className="cta-banner"><div className="relative z-10 max-w-xl"><p className="section-eyebrow text-accent">فرصتك تبدأ هنا</p><h2 className="mt-3 text-3xl font-black text-white sm:text-4xl">عندك وحدة حابب تعرضها؟</h2><p className="mt-3 leading-8 text-white/70">خلي وحدتك توصل لناس أكتر، وانضم لمجتمع سكن ماركت النهارده.</p><Link href="/register" className={cn(buttonVariants(), "mt-6 rounded-full bg-accent px-7 font-extrabold text-navy hover:bg-accent/90")}>أعلن عن وحدتك</Link></div><div className="cta-shape">⌂</div></div></section>

        <Section title="كلام من عملائنا" eyebrow="تجارب حقيقية"><div className="testimonial-card mx-auto max-w-3xl text-center"><div className="testimonial-avatar">م</div><div className="mt-4 text-accent">★★★★★</div><blockquote className="mt-4 text-lg font-semibold leading-9 text-navy sm:text-xl">“تجربة البحث كانت سهلة جدًا، ولقيت وحدتي في المكان والسعر اللي يناسبني. سكن ماركت بقى أول مكان أرجع له.”</blockquote><p className="mt-5 text-sm font-bold text-primary">منى أحمد <span className="font-normal text-muted">· القاهرة الجديدة</span></p></div></Section>

        <Section title="من مدونتنا" eyebrow="مقالات ونصائح"><div className="grid gap-5 md:grid-cols-3">{articles.map((article) => <article key={article.title} className="article-card"><div className="article-image"><img src={article.image} alt="" /></div><div className="p-5"><span className="text-xs font-bold text-primary">{article.tag}</span><h3 className="mt-2 font-extrabold leading-7 text-navy">{article.title}</h3><p className="mt-2 text-sm leading-6 text-muted">{article.text}</p><Link href="/about" className="mt-4 inline-block text-sm font-bold text-primary">اقرأ المزيد ←</Link></div></article>)}</div></Section>
      </div>
    </div>
  );
}
