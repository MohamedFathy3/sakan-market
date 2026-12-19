import { notFound } from "next/navigation";
import { PageBanner } from "@/components/page-banner";
import { PropertyGrid } from "@/features/listings/components/property-card";
import { RefTracker } from "@/features/sales/components/ref-tracker";
import { SiteShell } from "@/components/site-shell";
import { publicListingService } from "@/features/listings/server";
import { salesService } from "@/features/sales/server";

export async function MarketerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const marketer = await salesService.publicProfile(id, () => publicListingService.list());
  if (!marketer) notFound();
  const { listings } = marketer;
  return (
    <SiteShell>
      <RefTracker refId={marketer.id} />
      <div className="listing-page">
        <PageBanner title={marketer.name} crumbs={[{ label: "وحدات المسوق" }]}>
          <p>وحدات مختارة، احجز منها على طول.</p>
        </PageBanner>
        <section className="wrap listing-results">
          {listings.length ? <PropertyGrid listings={listings} query={`?ref=${marketer.id}`} /> : <p className="result-count">لسه مفيش وحدات مضافة.</p>}
        </section>
      </div>
    </SiteShell>
  );
}
