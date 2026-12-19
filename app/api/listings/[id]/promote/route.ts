import { promoteSchema } from "@/features/points/schemas/points.schema";
import { pointsService } from "@/features/points/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

// المالك بيميّز وحدته (مميزة أو Elite) وبتتخصم النقاط من رصيده
export const POST = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { user, error } = await requireRole(["owner", "company"]);
    if (error) return error;
    const body = await parseBody(request, promoteSchema);
    if (body.error) return body.error;
    return ok(pointsService.promote(user, (await params).id, body.data.kind), "تم تمييز الوحدة");
  });
