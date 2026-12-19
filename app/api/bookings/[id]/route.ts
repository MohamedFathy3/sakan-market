import { getSessionUser } from "@/features/auth/server";
import { bookingUpdateSchema } from "@/features/bookings/schemas/booking.schema";
import { bookingService } from "@/features/bookings/server";
import { HttpError, handle } from "@/lib/server/errors";
import { ok, parseBody } from "@/lib/server/http";

export const PATCH = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const user = await getSessionUser();
    if (!user) throw HttpError.unauthorized();
    const { id } = await params;
    const { data, error } = await parseBody(request, bookingUpdateSchema);
    if (error) return error;
    return ok(bookingService.update(user, id, data), "تم التحديث");
  });
