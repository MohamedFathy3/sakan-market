import { authService, sessionManager } from "@/features/auth/server";
import { registerSchema } from "@/features/auth/schemas/auth.schema";
import { handle } from "@/lib/server/errors";
import { ok, parseBody } from "@/lib/server/http";

export const POST = (request: Request) =>
  handle(async () => {
    const { data, error } = await parseBody(request, registerSchema);
    if (error) return error;
    const user = authService.register(data);
    await sessionManager.create(user.id);
    return ok(authService.toPublic(user), "تم إنشاء الحساب", 201);
  });
