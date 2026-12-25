import { CLEANER_ROLES, CREATORS } from "@/features/auth/domain/roles";
import { uploadService } from "@/features/uploads/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok } from "@/lib/server/http";

export const POST = (request: Request) =>
  handle(async () => {
    const { error } = await requireRole([...CREATORS, ...CLEANER_ROLES]);
    if (error) return error;
    const file = (await request.formData().catch(() => null))?.get("file");
    return ok({ url: await uploadService.save(file) }, "تم الرفع", 201);
  });
