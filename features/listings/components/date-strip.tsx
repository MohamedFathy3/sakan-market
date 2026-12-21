import Link from "next/link";
import { formatStay } from "@/lib/date";
import { formatNumber } from "@/lib/number-format";
import { searchHref } from "../domain/listing-search-params";
import type { DateOption } from "../server/listing-search";
import type { ListingFilters } from "../types/listing.types";

// نفس عدد الليالي، قبل أو بعد التواريخ المختارة لحد 3 أيام
export function DateStrip({ dates, filters, basePath }: { dates: DateOption[]; filters: ListingFilters; basePath: string }) {
  if (!dates.length) return null;
  return (
    <section className="date-strip" aria-label="تواريخ مرنة">
      <h2>تواريخك مرنة؟ <small>قبلها أو بعدها لحد ٣ أيام</small></h2>
      <ul>
        {dates.map((option) => {
          const body = <><b>{formatStay(option.checkIn, option.checkOut)}</b><small>{option.past ? "فات" : `${formatNumber(option.count)} متاحة`}</small></>;
          return (
            <li key={option.checkIn}>
              {option.past
                ? <span className="is-past">{body}</span>
                : <Link href={searchHref(basePath, filters, { checkIn: option.checkIn, checkOut: option.checkOut })} scroll={false} aria-current={option.selected ? "date" : undefined}>{body}</Link>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
