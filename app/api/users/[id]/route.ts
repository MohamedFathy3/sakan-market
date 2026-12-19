import { authService } from "@/features/auth/server";
import { discountSchema } from "@/features/auth/schemas/auth.schema";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";

// خصم الشركة: الأدمن بس
export const PATCH = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { error } = await requireRole(["admin"]);
    if (error) return error;
    const body = await parseBody(request, discountSchema);
    if (body.error) return body.error;
    return ok(authService.setCompanyDiscount((await params).id, body.data.discount), "تم تحديث خصم الشركة");
  });
