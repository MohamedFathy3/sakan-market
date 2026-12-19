import { cleaningService } from "@/features/cleaning/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok } from "@/lib/server/http";

// رد تأمين الضيف بعد ما يخلّص إقامته
export const POST = (_: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { user, error } = await requireRole(["admin", "cleaner"]);
    if (error) return error;
    return ok(cleaningService.returnInsurance(user, (await params).id), "تم تسجيل رد التأمين");
  });
