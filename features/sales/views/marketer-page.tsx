import { notFound } from "next/navigation";
import { PageBanner } from "@/components/page-banner";
import { DateStrip } from "@/features/listings/components/date-strip";
import { ListingResults } from "@/features/listings/components/listing-results";
import { SearchPanel } from "@/features/listings/components/search-panel";
import { parseListingFilters } from "@/features/listings/schemas/listing.schema";
import { RefTracker } from "@/features/sales/components/ref-tracker";
import { SiteShell } from "@/components/site-shell";
import { publicListingService } from "@/features/listings/server";
import { salesService } from "@/features/sales/server";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function MarketerPage({ params, searchParams }: Props) {
  const { id } = await params;
  const marketer = await salesService.publicProfile(id, () => publicListingService.list());
  if (!marketer) notFound();
  const path = `/m/${marketer.id}`;
  const filters = parseListingFilters(await searchParams);
  const { cities, phases, result } = await publicListingService.search(filters, marketer.listings.map((l) => l.id));
  return (
    <SiteShell>
      {!marketer.owner && <RefTracker refId={marketer.id} />}
      <div className="listing-page">
        <PageBanner title={marketer.name} crumbs={[{ label: marketer.owner ? "وحدات المالك" : "وحدات المسوق" }]}>
          <p>{marketer.owner ? "كل الوحدات المتاحة، اختار تواريخك واحجز على طول." : "وحدات مختارة، احجز منها على طول."}</p>
        </PageBanner>
        {marketer.listings.length ? (
          <>
            <div className="wrap banner-overlap"><SearchPanel {...filters} cities={cities} phases={phases} action={path} /></div>
            <div className="wrap"><DateStrip dates={result.dates} filters={filters} basePath={path} /></div>
            <ListingResults result={result} filters={filters} basePath={path} referrer={marketer.owner ? undefined : marketer.id} />
          </>
        ) : <section className="wrap listing-results"><p className="result-count">لسه مفيش وحدات مضافة.</p></section>}
      </div>
    </SiteShell>
  );
}
