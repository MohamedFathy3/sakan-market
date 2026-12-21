import "server-only";
import type { AvailabilityCalendar } from "@/features/bookings/server/availability-calendar";
import { DAY } from "@/lib/date";
import { BookingPolicy } from "../domain/booking-policy";
import { priceKind } from "../domain/rent-period";
import type { AvailabilityChecker } from "../domain/listing-filter";
import type { Listing } from "../types/listing.types";

// متاحة في الفترة دي: إيجار باليوم، مش محجوزة، والمدة مش أقل من الحد الأدنى ولا أكتر من الأقصى، والإخطار المسبق
export class StoreAvailabilityChecker implements AvailabilityChecker {
  constructor(private readonly calendar: AvailabilityCalendar) {}

  isAvailable(listing: Listing, checkIn: string, checkOut: string) {
    const nights = (Date.parse(checkOut) - Date.parse(checkIn)) / DAY;
    const fits = nights >= new BookingPolicy(listing).minNights(checkIn) && nights <= (listing.rules?.maxNights ?? 365);
    const noticed = Date.parse(checkIn) >= Date.now() + ((listing.rules?.noticeDays ?? 0) - 1) * DAY;
    return priceKind(listing) === "night" && fits && noticed && !this.calendar.overlaps(listing.id, checkIn, checkOut);
  }
}
