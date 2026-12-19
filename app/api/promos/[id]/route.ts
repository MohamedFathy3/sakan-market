import { promoService } from "@/features/promos/server";
import { SELLERS } from "@/features/auth/domain/roles";
import { toggleSchema } from "@/schemas/common";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

export const PATCH = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { user, error } = await requireRole(SELLERS);
    if (error) return error;
    const body = await parseBody(request, toggleSchema);
    if (body.error) return body.error;
    return ok(await promoService.setActive(user, (await params).id, body.data.active), "تم التحديث");
  });
