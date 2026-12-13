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

function Section({ title, href, children }: { title: string; href?: string; children: ReactNode }) {
  return (
    <section className="mx-auto grid w-full max-w-6xl gap-6 px-4">
      <div className="flex items-end justify-between gap-4">
        <h2 className="grid gap-2 text-3xl font-bold text-navy">
          {title}
          <span aria-hidden className="h-1 w-14 rounded-full bg-accent" />
        </h2>
        {href && <Link href={href} className="text-sm font-semibold text-primary">عرض الكل</Link>}
      </div>
      {children}
    </section>
  );
}

export default async function HomePage() {
  const listings = await getPublicListings();
  const featured = listings.filter((l) => l.featured).slice(0, 3);
  const latest = listings.filter((l) => !featured.includes(l)).slice(0, 6);
  const cities = Object.entries(
    listings.reduce<Record<string, number>>((acc, l) => ({ ...acc, [l.city]: (acc[l.city] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div data-full className="grid gap-16 pb-16">
      <div>
        <section
          className="bg-navy bg-cover bg-bottom text-center text-white"
          style={{ backgroundImage: `linear-gradient(rgb(13 40 66 / .55), rgb(13 40 66 / .25)), url(${JSON.stringify(siteConfig.heroImageUrl || "/art/hero.svg")})` }}
        >
          <div className="mx-auto grid max-w-3xl justify-items-center gap-5 px-4 pt-20 pb-36 sm:pt-28">
            <p className="rounded-full border border-accent/60 px-4 py-1 text-sm font-medium text-accent">{siteConfig.name} • استثمر معانا</p>
            <h1 className="text-4xl leading-tight font-bold sm:text-6xl">وحدتك على البحر <span className="text-accent">مستنياك</span></h1>
            <p className="max-w-xl text-lg text-white/85">{siteConfig.description}</p>
          </div>
        </section>
        <div className="relative mx-auto -mt-20 max-w-5xl px-4">
          <div className="rounded-3xl bg-card p-5 shadow-2xl shadow-navy/20 sm:p-7">
            <SearchBar />
          </div>
        </div>
      </div>

      <Section title="دور حسب نوع الوحدة">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Object.entries(TYPE_LABELS).map(([type, label]) => (
            <li key={type}>
              <Link href={`/listings?type=${type}`} className="group relative block aspect-[4/3] overflow-hidden rounded-3xl">
                <img src={`/art/${type}.svg`} alt="" className="size-full object-cover transition duration-500 group-hover:scale-105" />
                <span className="absolute inset-x-0 bottom-0 grid bg-linear-to-t from-navy to-transparent p-4 pt-12 text-white">
                  <span className="text-xl font-bold">{label}</span>
                  <span className="text-sm text-accent">{listings.filter((l) => l.type === type).length} إعلان</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {featured.length > 0 && (
        <Section title="إعلانات مميزة" href="/listings">
          <ListingGrid listings={featured} />
        </Section>
      )}

      <Section title="المناطق">
        <ul className="flex flex-wrap gap-3">
          {cities.map(([city, count]) => (
            <li key={city}>
              <Link href={`/listings?city=${encodeURIComponent(city)}`} className="flex items-center gap-3 rounded-full border border-border bg-card py-2 ps-5 pe-2 font-semibold hover:border-primary">
                {city}
                <span className="rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground">{count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {latest.length > 0 && (
        <Section title="أحدث الإعلانات" href="/listings">
          <ListingGrid listings={latest} />
        </Section>
      )}

      <section className="mx-auto w-full max-w-6xl px-4">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-navy p-8 text-white sm:p-12">
          <div className="grid gap-2">
            <h2 className="text-2xl font-bold">عندك وحدة للبيع أو الإيجار؟</h2>
            <p className="opacity-80">سجل حسابك وضيف إعلانك، وبعد المراجعة يظهر للناس.</p>
          </div>
          <Link href="/register" className={cn(buttonVariants(), "rounded-full bg-accent px-8 text-navy")}>أعلن عن وحدتك</Link>
        </div>
      </section>
    </div>
  );
}
