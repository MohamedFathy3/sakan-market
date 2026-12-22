import { visitSchema } from "@/features/sales/schemas/sales.schema";
import { salesService } from "@/features/sales/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";
import { SALES_ROLES } from "@/features/auth/domain/roles";

export const GET = () =>
  handle(async () => {
    const { user, error } = await requireRole(SALES_ROLES);
    return error ?? ok(salesService.stats(user));
  });

export const POST = (request: Request) =>
  handle(async () => {
    const { data, error } = await parseBody(request, visitSchema);
    if (error) return error;
    salesService.track(data);
    return ok(null);
  });
