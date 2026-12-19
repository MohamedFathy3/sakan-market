import { authService } from "@/features/auth/server";
import { createUserSchema } from "@/features/auth/schemas/auth.schema";
import { USER_MANAGERS } from "@/features/auth/domain/roles";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

export const GET = () =>
  handle(async () => {
    const { user, error } = await requireRole(USER_MANAGERS);
    return error ?? ok(authService.listFor(user));
  });

export const POST = (request: Request) =>
  handle(async () => {
    const { user, error } = await requireRole(USER_MANAGERS);
    if (error) return error;
    const body = await parseBody(request, createUserSchema);
    if (body.error) return body.error;
    return ok(authService.toPublic(authService.createUser(user, body.data)), "تمت الإضافة", 201);
  });
