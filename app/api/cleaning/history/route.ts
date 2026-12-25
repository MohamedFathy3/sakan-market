import { CLEANER_ROLES } from "@/features/auth/domain/roles";
import { cleaningService } from "@/features/cleaning/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok } from "@/lib/server/http";

export const GET = () =>
  handle(async () => {
    const { user, error } = await requireRole(CLEANER_ROLES);
    return error ?? ok(cleaningService.historyFor(user));
  });
