import { visitSchema } from "@/features/sales/schemas/sales.schema";
import { salesService } from "@/features/sales/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

export const GET = () =>
  handle(async () => {
    const { user, error } = await requireRole(["sales"]);
    return error ?? ok(salesService.stats(user));
  });

export const POST = (request: Request) =>
  handle(async () => {
    const { data, error } = await parseBody(request, visitSchema);
    if (error) return error;
    salesService.track(data);
    return ok(null);
  });
