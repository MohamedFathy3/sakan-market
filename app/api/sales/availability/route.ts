import { SALES_ROLES } from "@/features/auth/domain/roles";
import { priceKind } from "@/features/listings/domain/rent-period";
import { listingAccess } from "@/features/listings/server";
import { requireRole } from "@/lib/server/guard";
import { handle } from "@/lib/server/errors";
import { ok } from "@/lib/server/http";
import { store } from "@/lib/server/store";

export const GET = () =>
  handle(async () => {
    const { user, error } = await requireRole(SALES_ROLES);
    if (error) return error;

    const listings = listingAccess.marketableTo(user).filter(
      (listing) => listing.purpose === "rent" && priceKind(listing) === "night",
    );

    return ok({
      units: listings.map((listing) => {
        const bookings = store.bookings.filter((booking) => booking.listingId === listing.id);
        return {
          listingId: listing.id,
          code: listing.code ?? listing.id,
          title: listing.title,
          booked: bookings
            .filter((booking) => booking.status === "confirmed")
            .map(({ checkIn, checkOut }) => ({ checkIn, checkOut })),
          pending: bookings
            .filter((booking) => booking.status === "new")
            .map(({ checkIn, checkOut }) => ({ checkIn, checkOut })),
          blocked: listing.blocked ?? [],
        };
      }),
    });
  });
