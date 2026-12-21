import Link from "next/link";
import { BannerStrip } from "@/features/banners/components/banner-strip";
import { ArticleCard } from "@/features/home/components/article-card";
import { FeatureGrid } from "@/features/home/components/feature-grid";
import { PropertyCard, PropertyGrid } from "@/features/listings/components/property-card";
import { SearchPanel } from "@/features/listings/components/search-panel";
import { Hero } from "@/features/home/components/hero";
import { SectionTitle } from "@/components/section-title";
import { SiteShell } from "@/components/site-shell";
import { Testimonials } from "@/features/home/components/testimonials";
import { articles, partners, testimonials } from "@/features/home/data/home-content";
import { formatListingCount } from "@/lib/number-format";
import type { Listing } from "@/features/listings/types/listing.types";

export function HomePage({ listings }: { listings: Listing[] }) {
  const marked = listings.filter((l) => l.featured || l.elite);
  const featured = [...marked, ...listings.filter((l) => !l.featured && !l.elite)].slice(0, 6);
  const places = [...new Set(listings.map((l) => l.city))].slice(0, 4).map((name) => {
    const inCity = listings.filter((l) => l.city === name);
    return { name, count: inCity.length, image: inCity[0].imageUrl, featured: inCity.some((l) => l.featured) };
  });
  return (
    <SiteShell>
      <Hero />

      <div className="wrap search-wrap"><SearchPanel cities={[...new Set(listings.map((l) => l.city))]} phases={[...new Set(listings.flatMap((l) => (l.phase ? [l.phase] : [])))]} /></div>

      <BannerStrip placement="home" />

      <section id="why" className="why dotted">
        <div className="wrap">
          <SectionTitle title="ليه" accent="تختارنا؟" subtitle="معاك في كل خطوة وأنت بتدور على مكانك." />
          <FeatureGrid />
        </div>
      </section>

      <section id="featured" className="featured-band">
        <div className="wrap">
          <SectionTitle title="وحدات" accent="مميزة" subtitle="اختيارات مختارة بعناية في أماكن تحبها." />
          <PropertyGrid listings={featured} />
          <Link className="view-all" href="/listings">عرض الكل <span>←</span></Link>
        </div>
      </section>

      <section className="places dotted">
        <div className="wrap">
          <SectionTitle title="أماكن" accent="رائجة" subtitle="اختار المكان وشوف المتاح فيه." />
          <div className="places-grid">
            {places.map((place) => (
              <Link key={place.name} href={`/listings?city=${encodeURIComponent(place.name)}`} className="place-tile">
                <span className="place-photo" style={{ backgroundImage: `url(${JSON.stringify(place.image)})` }} />
                {place.featured && <span className="place-ribbon">مميز</span>}
                <span className="place-label"><strong>{place.name}</strong><small>{formatListingCount(place.count)}</small></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="popular-banner">
        <div className="popular-bg" />
        <div className="wrap banner-inner">
          <div className="banner-copy">
            <h2>عقارات رائجة</h2>
            <p>بنساعدك تلاقي أحسن الأماكن والعروض القريبة من اللي بتدور عليه. قارن بين الوحدات المميزة وكلّم صاحب الإعلان على طول.</p>
            <Link href="/listings" className="solid-button">ابدأ دلوقتي</Link>
          </div>
          <div className="banner-cards">
            {featured.slice(0, 2).map((listing) => <PropertyCard key={listing.id} listing={listing} />)}
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="dotted">
          <div className="wrap">
            <SectionTitle title="آراء" accent="العملاء" subtitle="نماذج عرض تجريبية — استبدلها بآراء موثقة قبل الإطلاق." />
            <Testimonials items={testimonials} />
          </div>
        </section>
      )}

      <section id="articles" className="articles-band">
        <div className="wrap">
          <SectionTitle title="مقالات" accent="ونصائح" subtitle="نصائح قبل ما تأجر أو تشتري." />
          <div className="article-grid">
            {articles.map((article) => <ArticleCard key={article.slug} article={article} />)}
          </div>
        </div>
      </section>

      {partners.length > 0 && (
        <section className="dotted">
          <div className="wrap">
            <SectionTitle title="شركاء" accent="النجاح" subtitle="الشركات اللي بتمثلنا." />
            <ul className="partner-logos">
              {partners.map((partner) => (
                <li key={partner.name} className="partner">
                  {partner.logoUrl ? <img src={partner.logoUrl} alt={partner.name} /> : <span>{partner.name}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </SiteShell>
  );
}
