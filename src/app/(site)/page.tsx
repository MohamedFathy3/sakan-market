import Link from "next/link";
import { ListingGrid } from "@/components/listings/listing-card";
import { SearchBar } from "@/components/listings/search-bar";
import { siteConfig } from "@/config/site";
import { getPublicListings } from "@/lib/server/listings";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const listings = await getPublicListings();
  return (
    <div className="grid gap-8">
      <section className="grid gap-4 rounded-2xl border border-border bg-card p-6 sm:p-10">
        <h1 className="text-3xl font-bold">{siteConfig.description}</h1>
        <SearchBar />
      </section>
      <section className="grid gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">أحدث الإعلانات</h2>
          <Link href="/listings" className="text-sm font-semibold text-primary">عرض الكل</Link>
        </div>
        <ListingGrid listings={listings.slice(0, 6)} />
      </section>
    </div>
  );
}
