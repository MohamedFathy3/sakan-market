import { cleaningService } from "@/features/cleaning/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok } from "@/lib/server/http";
import { CLEANER_ROLES } from "@/features/auth/domain/roles";

export const GET = () =>
  handle(async () => {
    const { user, error } = await requireRole(["admin", ...CLEANER_ROLES]);
    return error ?? ok(cleaningService.itemsFor(user));
  });
