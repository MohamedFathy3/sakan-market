import "server-only";
import { partnerDiscount, userRepository } from "@/features/auth/server";
import { publicListingService } from "@/features/listings/server";
import { promoService } from "@/features/promos/server";
import { store } from "@/lib/server/store";
import { availabilityCalendar } from "./availability-calendar";
import { BookingAccess } from "./booking-access";
import { BookingService } from "./booking.service";

export const bookingAccess = new BookingAccess(() => store.bookings);
export const bookingService = new BookingService(
  () => store.bookings,
  bookingAccess,
  availabilityCalendar,
  publicListingService,
  () => store.listings,
  promoService,
  userRepository,
  partnerDiscount,
);
