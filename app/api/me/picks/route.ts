import { picksSchema } from "@/features/sales/schemas/sales.schema";
import { salesService } from "@/features/sales/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

export const PATCH = (request: Request) =>
  handle(async () => {
    const { user, error } = await requireRole(["sales"]);
    if (error) return error;
    const body = await parseBody(request, picksSchema);
    if (body.error) return body.error;
    return ok(salesService.pick(user, body.data.listingId, body.data.picked), "تم الحفظ");
  });
