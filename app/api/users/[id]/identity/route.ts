import { authService } from "@/features/auth/server";
import { identityReviewSchema } from "@/features/auth/schemas/auth.schema";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

// الأدمن بيأكد الهوية أو يرفضها
export const PATCH = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { error } = await requireRole(["admin"]);
    if (error) return error;
    const body = await parseBody(request, identityReviewSchema);
    if (body.error) return body.error;
    return ok(authService.reviewIdentity((await params).id, body.data.status, body.data.note), body.data.status === "verified" ? "اتأكدت الهوية" : "اترفضت الهوية");
  });
