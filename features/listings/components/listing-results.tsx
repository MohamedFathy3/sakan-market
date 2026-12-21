import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { formatStay } from "@/lib/date";
import { formatNumber } from "@/lib/number-format";
import type { ListingSearchResult } from "../server/listing-search";
import type { ListingFilters } from "../types/listing.types";
import { ListingFiltersPanel } from "./listing-filters-panel";
import { ListingRow } from "./listing-row";

// الفلاتر على الجنب والنتايج جنبها: المتاح في التواريخ، وبعده المتاح قريب منها
export function ListingResults({ result, filters, basePath, referrer, sponsored }: { result: ListingSearchResult; filters: ListingFilters; basePath: string; referrer?: string; sponsored?: ReactNode }) {
  const { exact, nearby, facets } = result;
  const { checkIn, checkOut, availability } = filters;
  const stay = checkIn && checkOut ? { checkIn, checkOut } : undefined;
  const showExact = !stay || !availability || availability.includes("exact");
  const showNearby = nearby.length > 0;

  return (
    <section className="wrap listing-results listing-layout">
      <ListingFiltersPanel filters={filters} facets={facets} basePath={basePath} />
      <div className="listing-rows">
        <p className="result-count" role="status">
          {stay
            ? [showExact && `${formatNumber(exact.length)} متاحة في تواريخك`, showNearby && `${formatNumber(nearby.length)} في تواريخ قريبة`].filter(Boolean).join(" • ") || "مفيش نتايج"
            : `${formatNumber(exact.length)} وحدة متاحة`}
        </p>
        {stay && showExact && exact.length > 0 && <h2>متاحة في تواريخك ({formatStay(stay.checkIn, stay.checkOut)})</h2>}
        {exact.map((listing, index) => (
          <Fragment key={listing.id}>
            <ListingRow listing={listing} stay={stay} referrer={referrer} eager={index === 0} />
            {index === Math.min(1, exact.length - 1) && sponsored}
          </Fragment>
        ))}
        {exact.length === 0 && (showExact || !showNearby) && (
          <div className="empty-state listing-empty">
            <p>{stay && showExact ? `مفيش وحدات متاحة من ${formatStay(stay.checkIn, stay.checkOut)} بالفلاتر دي.` : "مفيش وحدات مطابقة للفلاتر دي."}{showNearby && " شوف المتاح في تواريخ قريبة تحت."}</p>
            {!showNearby && <Link href={basePath}>امسح البحث وشوف كل الوحدات</Link>}
          </div>
        )}
        {showNearby && (
          <>
            <h2>متاحة قبل أو بعد تواريخك لحد ٣ أيام</h2>
            {nearby.map(({ listing, stay: option }) => <ListingRow key={listing.id} listing={listing} stay={option} shifted referrer={referrer} />)}
          </>
        )}
      </div>
    </section>
  );
}
