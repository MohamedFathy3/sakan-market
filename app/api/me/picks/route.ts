import { picksSchema } from "@/features/sales/schemas/sales.schema";
import { salesService } from "@/features/sales/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";
import { SALES_ROLES } from "@/features/auth/domain/roles";

export const PATCH = (request: Request) =>
  handle(async () => {
    const { user, error } = await requireRole(SALES_ROLES);
    if (error) return error;
    const body = await parseBody(request, picksSchema);
    if (body.error) return body.error;
    return ok(salesService.pick(user, body.data.listingId, body.data.picked), "تم الحفظ");
  });
