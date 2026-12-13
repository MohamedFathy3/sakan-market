"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ListingService } from "@/domain/listing-service";
import type { Listing, ListingFilters } from "@/domain/listing";
import { createListingRepository } from "@/data/listing-source";
import { articles, homeFeatures, popularPlaces } from "@/data/home-content";
import { PropertyCard } from "@/components/property-card";
import { SearchPanel } from "@/components/search-panel";
import { SectionTitle } from "@/components/section-title";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

const service = new ListingService(createListingRepository());

export function HomePage({ initialListings }: { initialListings: Listing[] }) {
  const [filters, setFilters] = useState<ListingFilters>({ purpose: "all", city: "all", type: "all" });
  const [results, setResults] = useState(initialListings);

  useEffect(() => {
    let active = true;
    service.getFeatured(6).then((remote) => { if (active && remote.length) setResults(remote); });
    return () => { active = false; };
  }, []);

  const featured = useMemo(() => results.filter((listing) => listing.featured).slice(0, 6), [results]);
  const bannerListings = useMemo(() => (featured.length ? featured : results).slice(0, 2), [featured, results]);

  async function handleSearch() {
    setResults(await service.search(filters));
    document.getElementById("featured")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return <><SiteHeader /><main><section className="reference-hero"><div className="hero-silhouette" /><div className="container hero-inner"><div className="hero-copy"><p className="hero-overline">Sakan Market <span>•</span> FIND YOUR PLACE</p><h1>THE BEST WAY TO FIND<br /><strong>YOUR DREAM HOME</strong></h1><p>اكتشف وحدات مميزة للبيع والإيجار في أفضل الأماكن. كل ما تحتاجه لتلاقي بيتك المناسب في مكان واحد.</p><div className="hero-actions"><Link href="#featured" className="solid-button">ابدأ البحث</Link><button className="play-button" aria-label="تشغيل الفيديو">▶</button></div></div><div className="hero-art"><img src="/images/hero-villa.jpg" alt="فيلا مميزة" /></div></div></section><div className="container search-wrap"><SearchPanel filters={filters} setFilters={setFilters} onSearch={handleSearch} /></div><div className="home-content"><section id="why" className="container section-block"><SectionTitle eyebrow="WHY CHOOSE US" title="ليه تختارنا؟" subtitle="We provide full service at every step." /><div className="feature-grid">{homeFeatures.map((feature) => <article className="feature-box" key={feature.title}><span className="feature-icon">{feature.icon}</span><h3>{feature.title}</h3><p>{feature.text}</p></article>)}</div></section><section id="featured" className="featured-band section-block"><div className="container"><SectionTitle eyebrow="FEATURED PROPERTIES" title="وحدات مميزة" subtitle="اختيارات مختارة بعناية في أماكن تحبها." /><div className="property-grid">{featured.map((listing) => <PropertyCard key={listing.id} listing={listing} />)}</div>{!featured.length && <p className="empty-state">مفيش وحدات بنفس البحث. جرّب تغيّر الفلاتر.</p>}<Link className="view-all" href="/listings">عرض الكل <span>←</span></Link></div></section><section className="container section-block"><SectionTitle eyebrow="POPULAR PLACES" title="أماكن رائجة" subtitle="Properties In Most Popular Places." /><div className="places-grid">{popularPlaces.map((place, index) => <Link key={place.name} href={`/listings?city=${encodeURIComponent(place.name)}`} className={`place-tile place-${index + 1}`} style={{ backgroundImage: `url(${place.image})` }}><span><strong>{place.name}</strong><small>{place.count} Properties</small></span></Link>)}</div></section><section className="popular-banner"><div className="container banner-inner"><div className="banner-copy"><h2>Popular Properties</h2><p>نساعدك تلاقي أفضل الأماكن والعروض القريبة منك، مع اختيارات موثوقة تناسب احتياجك.</p><Link href="/listings" className="solid-button">شوف كل العقارات</Link></div><div className="banner-cards">{bannerListings.map((listing) => <PropertyCard key={listing.id} listing={listing} />)}</div></div></section><section className="container section-block testimonial-section"><SectionTitle eyebrow="CLIENTS TESTIMONIALS" title="آراء عملائنا" subtitle="We collect reviews from our customers." /><div className="testimonial"><div className="testimonial-avatar">LS</div><h3>Lisa Smith</h3><small>New York</small><div className="stars">★★★★★</div><blockquote>“لقيت الوحدة اللي بدور عليها بسهولة، وكل التفاصيل كانت واضحة والتواصل كان ممتاز.”</blockquote><div className="testimonial-dots">● ○ ○ ○ ○</div></div></section><section id="articles" className="articles-band section-block"><div className="container"><SectionTitle eyebrow="ARTICLES & TIPS" title="مقالات ونصائح" subtitle="Read the latest news from our blog." /><div className="article-grid">{articles.map((article) => <article className="article-card" key={article.title}><img src={article.image} alt="" /><div><p className="article-date">{article.date}　♡ 306　♧ 34</p><h3>{article.title}</h3><p>{article.text}</p><Link href="#articles">اقرأ المزيد...</Link></div></article>)}</div></div></section><section id="partners" className="partners section-block"><div className="container"><SectionTitle eyebrow="OUR PARTNERS" title="شركاؤنا" subtitle="The Companies That Represent Us." /><div className="partner-logos"><span>◉ HOME</span><span>NEW AGE</span><span>SEASIDE</span><span>NEVADA</span><span>MAR & CO.</span><span>⌂ ESTATE</span></div></div></section></div></main><SiteFooter /></>;
}
