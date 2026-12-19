import { promoService } from "@/features/promos/server";
import { promoSchema } from "@/features/promos/schemas/promo.schema";
import { SELLERS } from "@/features/auth/domain/roles";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

export const GET = () =>
  handle(async () => {
    const { user, error } = await requireRole(SELLERS);
    return error ?? ok(await promoService.listFor(user));
  });

export const POST = (request: Request) =>
  handle(async () => {
    const { user, error } = await requireRole(SELLERS);
    if (error) return error;
    const body = await parseBody(request, promoSchema);
    if (body.error) return body.error;
    return ok(await promoService.create(user, body.data), "تمت الإضافة", 201);
  });
