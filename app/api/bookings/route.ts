import { getSessionUser } from "@/features/auth/server";
import { bookingSchema } from "@/features/bookings/schemas/booking.schema";
import { bookingService } from "@/features/bookings/server";
import { HttpError, handle } from "@/lib/server/errors";
import { ok, parseBody } from "@/lib/server/http";

export const GET = () =>
  handle(async () => {
    const user = await getSessionUser();
    if (!user) throw HttpError.unauthorized();
    return ok(bookingService.list(user));
  });

// طلب حجز من الزائر
export const POST = (request: Request) =>
  handle(async () => {
    const { data, error } = await parseBody(request, bookingSchema);
    if (error) return error;
    const booking = await bookingService.create(data, await getSessionUser());
    return ok({ id: booking.id }, "طلب الحجز اتسجل", 201);
  });
