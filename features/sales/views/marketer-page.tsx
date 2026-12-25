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
import { MarketerAvatar } from "@/features/sales/components/marketer-avatar";
import { activityService } from "@/features/activities/server";
import { ActivityList } from "@/features/activities/components/activity-card";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function MarketerPage({ params, searchParams }: Props) {
  const { id } = await params;
  const marketer = await salesService.publicProfile(id, () => publicListingService.list());
  if (!marketer) notFound();
  const path = `/m/${marketer.id}`;
  // نوع الصفحة اللي بيظهر للعميل
  const kind = marketer.role === "broker" ? "بروكر" : "سيلز";
  const filters = parseListingFilters(await searchParams);
  const { cities, phases, result } = await publicListingService.search(filters, marketer.listings.map((l) => l.id));
  // المسوق (سيلز / بروكر / سوبر سيلز) بيشير الأنشطة كمان، فبتظهر تحت وحداته
  const activities = marketer.owner ? [] : await activityService.listPublic();
  return (
    <SiteShell>
      {!marketer.owner && <RefTracker refId={marketer.id} />}
      <div className="listing-page">
        <PageBanner
          title={marketer.name}
          crumbs={[{ label: marketer.owner ? "وحدات المالك" : `صفحة ${kind}` }]}
          lead={!marketer.owner && (
            <div className="mk-id">
              <MarketerAvatar src={marketer.avatarUrl || "/young-bearded-man-with-striped-shirt_273609-5677.avif"} name={marketer.name} />
              <span className="mk-badge">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Zm-3 9 2 2 4-4" /></svg>
                صفحة {kind} على Luxlane
              </span>
            </div>
          )}
        >
          <p>{marketer.owner ? "كل الوحدات المتاحة، اختار تواريخك واحجز على طول." : `الوحدات والأنشطة دي مختارة من ${marketer.name}، احجز منها على طول والحجز بيتسجل باسمه.`}</p>
        </PageBanner>
        {marketer.listings.length ? (
          <>
            <div className="wrap banner-overlap"><SearchPanel {...filters} cities={cities} phases={phases} action={path} /></div>
            <div className="wrap"><DateStrip dates={result.dates} filters={filters} basePath={path} /></div>
            <ListingResults result={result} filters={filters} basePath={path} referrer={marketer.owner ? undefined : marketer.id} />
          </>
        ) : <section className="wrap listing-results"><p className="result-count">لسه مفيش وحدات مضافة.</p></section>}
        {activities.length > 0 && (
          <section className="wrap marketer-acts" id="activities">
            <div className="marketer-acts-head">
              <h2>الأنشطة والرياضات المائية</h2>
              <p>بنانا بوت وجت سكي وأنشطة تانية قريبة، كلّم المشغّل على طول.</p>
            </div>
            <ActivityList list={activities} />
          </section>
        )}
      </div>
    </SiteShell>
  );
}
