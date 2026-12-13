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

function Section({ title, eyebrow, href, children, className }: { title: string; eyebrow?: string; href?: string; children: ReactNode; className?: string }) {
  return <section className={cn("mx-auto grid w-full max-w-6xl gap-6 px-4", className)}><div className="section-heading"><div><span className="section-rule" />{eyebrow && <p className="section-eyebrow">{eyebrow}</p>}<h2>{title}</h2></div>{href && <Link href={href} className="section-link">عرض الكل <span>←</span></Link>}</div>{children}</section>;
}

const features = [
  { icon: "⌂", title: "اختيارات واسعة", text: "آلاف الوحدات المختارة في أهم المدن والمناطق." },
  { icon: "♢", title: "موثوق وآمن", text: "تفاصيل واضحة وإعلانات يتم مراجعتها بعناية." },
  { icon: "▣", title: "تمويل سهل", text: "اختيارات تناسب ميزانيتك وتواصل مباشر مع المعلن." },
];

const articles = [
  { title: "اكتشف عالمك", date: "11 Apr, 2026", image: "/art/chalet.svg", text: "خطوات بسيطة تساعدك تبدأ رحلة البحث عن بيتك الجديد." },
  { title: "اختار المكان الصح", date: "10 May, 2026", image: "/art/apartment.svg", text: "أفكار ونصائح لاختيار الوحدة المناسبة لاحتياجاتك." },
  { title: "كل الأماكن هنا", date: "09 Jan, 2026", image: "/art/villa.svg", text: "أماكن مميزة وفرص جديدة للسكن والاستثمار." },
];

export default async function HomePage() {
  const listings = await getPublicListings();
  const featured = listings.filter((l) => l.featured).slice(0, 3);
  const latest = listings.filter((l) => !featured.includes(l)).slice(0, 3);
  const allCards = [...featured, ...latest];
  const cities = Object.entries(listings.reduce<Record<string, number>>((acc, l) => ({ ...acc, [l.city]: (acc[l.city] ?? 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 4);
  const cityImages = ["/art/villa.svg", "/art/apartment.svg", "/art/chalet.svg", "/art/studio.svg"];

  return <div data-full className="reference-home pb-16">
    <section className="reference-hero">
      <div className="hero-city-silhouette" />
      <div className="mx-auto grid max-w-6xl items-center px-4 pb-28 pt-32 sm:min-h-[590px] sm:grid-cols-2 sm:pt-36">
        <div className="hero-copy relative z-10 text-center sm:text-start"><p className="hero-overline">{siteConfig.name} <span>•</span> FIND YOUR PLACE</p><h1>THE BEST WAY TO FIND<br /><strong>YOUR DREAM HOME</strong></h1><p className="hero-description">اكتشف وحدات مميزة للبيع والإيجار في أفضل الأماكن. كل ما تحتاجه لتلاقي بيتك المناسب في مكان واحد.</p><div className="flex items-center justify-center gap-3 sm:justify-start"><Link href="/listings" className={cn(buttonVariants(), "rounded-full bg-white px-7 font-extrabold text-primary hover:bg-white/90")}>ابدأ البحث</Link><button className="hero-play" aria-label="شاهد الفيديو">▶</button></div></div>
        <div className="hero-house-art hidden sm:block"><img src={siteConfig.heroImageUrl || "/art/hero.svg"} alt="بيوت مميزة" /></div>
      </div>
    </section>

    <div className="reference-search mx-auto -mt-14 max-w-5xl px-4"><SearchBar /></div>

    <div className="mt-20 grid gap-20 sm:mt-24 sm:gap-24">
      <Section title="ليه تختارنا؟" eyebrow="نساعدك تلاقي بيتك بسهولة"><div className="feature-grid">{features.map((feature) => <article key={feature.title} className="feature-box"><span className="feature-icon">{feature.icon}</span><h3>{feature.title}</h3><p>{feature.text}</p></article>)}</div></Section>

      {allCards.length > 0 && <Section title="وحدات مميزة" eyebrow="اختياراتنا ليك" href="/listings" className="featured-section"><p className="section-subtitle">وحدات مختارة بعناية في أماكن تحبها.</p><ListingGrid listings={allCards} /><Link href="/listings" className="view-all-button">عرض الكل <span>←</span></Link></Section>}

      <Section title="أماكن رائجة" eyebrow="اكتشف أشهر الأماكن"><p className="section-subtitle">اختار مدينتك وابدأ رحلة البحث.</p><div className="places-mosaic">{cities.map(([city, count], index) => <Link key={city} href={`/listings?city=${encodeURIComponent(city)}`} className={cn("place-card", `place-${index + 1}`)} style={{ backgroundImage: `url(${cityImages[index]})` }}><span><strong>{city}</strong><small>{count} إعلان متاح</small></span></Link>)}</div></Section>

      <section className="popular-banner"><div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 px-4 py-14 sm:flex-row"><div className="max-w-sm text-center text-white sm:text-start"><p className="section-eyebrow text-white/70">اختيارات مميزة</p><h2 className="mt-3 text-3xl font-extrabold">عقارات تستحق المشاهدة</h2><p className="mt-3 leading-7 text-white/75">تصفح أحدث الوحدات التي أضافها ملاك ومسوقون موثوقون.</p><Link href="/listings" className="mt-5 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-extrabold text-white">شوف كل العقارات</Link></div><div className="banner-cards">{allCards.slice(0, 2).map((listing) => <div key={listing.id} className="banner-mini-card"><img src={listing.imageUrl} alt="" /><b>{listing.title}</b><small>{listing.city}</small></div>)}</div></div></section>

      <Section title="آراء عملائنا" eyebrow="تجارب حقيقية"><div className="reference-testimonial"><div className="testimonial-avatar">م</div><div className="stars">★★★★★</div><blockquote>“لقيت الوحدة اللي بدور عليها بسرعة وبكل سهولة. التفاصيل كانت واضحة والتواصل مع المعلن كان ممتاز.”</blockquote><p><strong>منى أحمد</strong><span>القاهرة الجديدة</span></p><div className="testimonial-dots">● ○ ○ ○</div></div></Section>

      <Section title="مقالات ونصائح" eyebrow="آخر الأخبار من مدونتنا"><div className="article-grid">{articles.map((article) => <article key={article.title} className="reference-article"><img src={article.image} alt="" /><div className="p-5"><p className="article-meta">{article.date} <span>♡</span></p><h3>{article.title}</h3><p>{article.text}</p><Link href="/about">اقرأ المزيد...</Link></div></article>)}</div></Section>

      <section className="partners-section"><div className="mx-auto max-w-6xl px-4 text-center"><p className="section-eyebrow">شركاؤنا</p><h2 className="mt-2 text-2xl font-extrabold text-navy">شركات تثق بها</h2><div className="partners-row"><span>◉ HOME</span><span>NEW AGE</span><span>SEASIDE</span><span>NEVADA</span><span>MAR & CO.</span><span>⌂ ESTATE</span></div></div></section>
    </div>
  </div>;
}
