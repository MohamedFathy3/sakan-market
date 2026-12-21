import { BannerStrip } from "@/features/banners/components/banner-strip";
import { SponsoredCards } from "@/features/banners/components/sponsored-card";
import { PageBanner } from "@/components/page-banner";
import { SiteShell } from "@/components/site-shell";
import { DateStrip } from "@/features/listings/components/date-strip";
import { ListingResults } from "@/features/listings/components/listing-results";
import { SearchPanel } from "@/features/listings/components/search-panel";
import { listingHeading } from "@/features/listings/domain/listing-heading";
import { parseListingFilters } from "@/features/listings/schemas/listing.schema";
import { publicListingService } from "@/features/listings/server";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const PATH = "/listings";

export async function ListingsPage({ searchParams }: Props) {
  const filters = parseListingFilters(await searchParams);
  const { cities, phases, result } = await publicListingService.search(filters);
  const { title, crumbs } = listingHeading(filters);
  return (
    <SiteShell>
      <div className="listing-page">
        <PageBanner title={title} crumbs={crumbs}>
          <p>اختار من بين وحدات للبيع والإيجار.</p>
        </PageBanner>
        <div className="wrap banner-overlap"><SearchPanel {...filters} cities={cities} phases={phases} /></div>
        <div className="wrap"><DateStrip dates={result.dates} filters={filters} basePath={PATH} /></div>
        <BannerStrip placement="listings" />
        <ListingResults result={result} filters={filters} basePath={PATH} sponsored={<SponsoredCards />} />
      </div>
    </SiteShell>
  );
}
