import { z } from "zod";
import { SALES_ROLES } from "@/features/auth/domain/roles";
import { authService, userRepository } from "@/features/auth/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

// صورة بروفايل المسوق: بتظهر للعملاء في صفحته. لازم تكون صورة مرفوعة على الموقع، وفاضية = تتشال
const profileSchema = z.object({ avatarUrl: z.string().regex(/^(\/api\/uploads\/[\w-]+)?$/, "ارفع الصورة الأول") });

export const PATCH = (request: Request) =>
  handle(async () => {
    const { user, error } = await requireRole(SALES_ROLES);
    if (error) return error;
    const body = await parseBody(request, profileSchema);
    if (body.error) return body.error;
    const stored = userRepository.findById(user.id)!;
    stored.avatarUrl = body.data.avatarUrl || undefined;
    return ok(authService.toPublic(stored), body.data.avatarUrl ? "اتحفظت الصورة" : "اتشالت الصورة");
  });
