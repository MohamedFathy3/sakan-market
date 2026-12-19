"use client";
import { QueryState } from "@/components/dashboard/query-state";
import { useMyListings } from "@/features/listings/hooks/use-listings";
import { useBookings } from "../hooks/use-bookings";
import { UnitsCalendar } from "./units-calendar";

// كل وحدات الإيجار في تقويم واحد (الأدمن: الكل، المالك: وحداته)
export function BookingsCalendar({ listingId }: { listingId?: string }) {
  const listings = useMyListings();
  const bookings = useBookings();
  return (
    <QueryState query={listings}>
      {(all) => (
        <QueryState query={bookings}>
          {(rows) => {
            const rent = all.filter((l) => l.purpose === "rent" && (!listingId || l.id === listingId));
            return <UnitsCalendar listings={rent} bookings={rows.filter((b) => !listingId || b.listingId === listingId)} />;
          }}
        </QueryState>
      )}
    </QueryState>
  );
}
