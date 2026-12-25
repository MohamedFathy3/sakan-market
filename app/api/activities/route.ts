import { CREATORS } from "@/features/auth/domain/roles";
import { activityFiltersSchema, activitySchema } from "@/features/activities/schemas/activity.schema";
import { activityService } from "@/features/activities/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

export const GET = (request: Request) =>
  handle(async () => {
    const params = new URL(request.url).searchParams;
    if (params.get("scope") === "mine") {
      const { user, error } = await requireRole(CREATORS);
      return error ?? ok(await activityService.listMine(user));
    }
    const filters = activityFiltersSchema.parse(Object.fromEntries([...new Set(params.keys())].map((key) => [key, params.getAll(key)])));
    return ok(await activityService.listPublic(filters));
  });

export const POST = (request: Request) =>
  handle(async () => {
    const { user, error } = await requireRole(CREATORS);
    if (error) return error;
    const body = await parseBody(request, activitySchema);
    if (body.error) return body.error;
    return ok(await activityService.create(user, body.data), "تم إضافة النشاط", 201);
  });
