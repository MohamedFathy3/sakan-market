import { PricingCalculator } from "@/features/listings/domain/pricing-calculator";
import { publicListingService } from "@/features/listings/server";
import { promoService } from "@/features/promos/server";
import { promoCheckSchema } from "@/features/bookings/schemas/booking.schema";
import { promoDiscount } from "@/lib/pricing";
import { HttpError, handle } from "@/lib/server/errors";
import { ok, parseBody } from "@/lib/server/http";

export const POST = (request: Request) =>
  handle(async () => {
    const { data, error } = await parseBody(request, promoCheckSchema);
    if (error) return error;
    const listing = await publicListingService.get(data.listingId);
    if (!listing) throw HttpError.notFound("الوحدة مش موجودة");
    const { nights, total } = new PricingCalculator(listing).quote(data.checkIn, data.checkOut);
    const promo = await promoService.validate(data.code, listing, nights);
    return ok({ code: promo.code, discount: promoDiscount(total, promo) });
  });
