import { grantPointsSchema } from "@/features/points/schemas/points.schema";
import { pointsService } from "@/features/points/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

// الأدمن بيزود نقاط لمالك (أو بيخصم)
export const POST = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { user, error } = await requireRole(["admin"]);
    if (error) return error;
    const body = await parseBody(request, grantPointsSchema);
    if (body.error) return body.error;
    return ok(pointsService.grant(user, (await params).id, body.data.amount, body.data.reason), "تم تحديث النقاط");
  });
