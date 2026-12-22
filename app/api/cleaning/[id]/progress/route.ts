import { z } from "zod";
import { cleaningService } from "@/features/cleaning/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok, parseBody } from "@/lib/server/http";
import { CLEANER_ROLES } from "@/features/auth/domain/roles";

const progressSchema = z.object({ checked: z.array(z.string().trim().min(1).max(200)).max(100) });

// المنظف بيحفظ البنود اللي علّم عليها وهو شغال
export const PUT = (request: Request, { params }: { params: Promise<{ id: string }> }) =>
  handle(async () => {
    const { user, error } = await requireRole(CLEANER_ROLES);
    if (error) return error;
    const body = await parseBody(request, progressSchema);
    if (body.error) return body.error;
    return ok(cleaningService.progress(user, (await params).id, body.data.checked));
  });
