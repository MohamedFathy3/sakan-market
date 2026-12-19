import { BannerStrip } from "@/features/banners/components/banner-strip";
import { PageBanner } from "@/components/page-banner";
import { PropertyGrid } from "@/features/listings/components/property-card";
import { SearchPanel } from "@/features/listings/components/search-panel";
import { SiteShell } from "@/components/site-shell";
import { listingFiltersSchema } from "@/features/listings/schemas/listing.schema";
import { publicListingService } from "@/features/listings/server";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function ListingsPage({ searchParams }: Props) {
  const params = await searchParams;
  const filters = listingFiltersSchema.parse(Object.fromEntries(Object.entries(params).map(([key, value]) => [key, Array.isArray(value) ? undefined : value])));
  const { cities, phases, listings } = await publicListingService.listWithFacets(filters);
  return (
    <SiteShell>
      <div className="listing-page">
        <PageBanner title="كل الوحدات" crumbs={[{ label: "الوحدات" }]}>
          <p>اختار من بين وحدات للبيع والإيجار.</p>
        </PageBanner>
        <div className="wrap banner-overlap"><SearchPanel {...filters} cities={cities} phases={phases} /></div>
        <BannerStrip placement="listings" />
        <section className="wrap listing-results">
          <p className="result-count">{listings.length} وحدة متاحة</p>
          <PropertyGrid listings={listings} query={filters.checkIn ? `?checkIn=${filters.checkIn}&checkOut=${filters.checkOut}${filters.guests ? `&guests=${filters.guests}` : ""}` : ""} />
        </section>
      </div>
    </SiteShell>
  );
}
