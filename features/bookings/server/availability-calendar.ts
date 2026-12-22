import "server-only";
import type { Listing } from "@/features/listings/types/listing.types";
import { addDays } from "@/lib/date";
import { store } from "@/lib/server/store";
import type { Booking } from "../types/booking.types";

// المحجوز = الحجوزات المؤكدة + الأيام اللي صاحب الوحدة قافلها
export class AvailabilityCalendar {
  constructor(
    private readonly bookings: () => Booking[],
    private readonly listings: () => Listing[],
  ) {}

  confirmedRanges(listingId: string, excludeBookingId?: string) {
    return [
      ...this.bookings().filter((b) => b.id !== excludeBookingId && b.listingId === listingId && b.status === "confirmed").map(({ checkIn, checkOut }) => ({ checkIn, checkOut })),
      ...(this.listings().find((l) => l.id === listingId)?.blocked ?? []).map((day) => ({ checkIn: day, checkOut: addDays(day, 1) })),
    ];
  }

  // يوم المغادرة ينفع يبقى يوم وصول لحجز تاني
  overlaps(listingId: string, checkIn: string, checkOut: string, excludeBookingId?: string) {
    return this.confirmedRanges(listingId, excludeBookingId).some((range) => checkIn < range.checkOut && checkOut > range.checkIn);
  }
}

export const availabilityCalendar = new AvailabilityCalendar(() => store.bookings, () => store.listings);
