import { SELLERS } from "@/features/auth/domain/roles";
import { manualBookingSchema } from "@/features/bookings/schemas/booking.schema";
import { bookingService } from "@/features/bookings/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

// حجز من لوحة التحكم (صاحب الوحدة أو الأدمن)
export const POST = (request: Request) =>
  handle(async () => {
    const { user, error } = await requireRole(SELLERS);
    if (error) return error;
    const body = await parseBody(request, manualBookingSchema);
    if (body.error) return body.error;
    return ok(bookingService.createManual(user, body.data), "تم تسجيل الحجز", 201);
  });
