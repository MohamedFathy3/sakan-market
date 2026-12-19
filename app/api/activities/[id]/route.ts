import { SELLERS } from "@/features/auth/domain/roles";
import { getSessionUser } from "@/features/auth/server";
import { activityActionSchema, activitySchema } from "@/features/activities/schemas/activity.schema";
import { activityService } from "@/features/activities/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

type Context = { params: Promise<{ id: string }> };

export const GET = (_: Request, { params }: Context) =>
  handle(async () => ok(await activityService.get((await params).id, await getSessionUser())));

export const PUT = (request: Request, { params }: Context) =>
  handle(async () => {
    const { user, error } = await requireRole(SELLERS);
    if (error) return error;
    const body = await parseBody(request, activitySchema);
    if (body.error) return body.error;
    return ok(await activityService.update(user, (await params).id, body.data), "تم التعديل");
  });

export const PATCH = (request: Request, { params }: Context) =>
  handle(async () => {
    const { user, error } = await requireRole(SELLERS);
    if (error) return error;
    const body = await parseBody(request, activityActionSchema);
    if (body.error) return body.error;
    return ok(await activityService.act(user, (await params).id, body.data), "تم التحديث");
  });

export const DELETE = (_: Request, { params }: Context) =>
  handle(async () => {
    const { user, error } = await requireRole(SELLERS);
    if (error) return error;
    await activityService.remove(user, (await params).id);
    return ok(null, "تم الحذف");
  });
