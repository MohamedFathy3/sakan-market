import { cleaningService } from "@/features/cleaning/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok } from "@/lib/server/http";

export const GET = () =>
  handle(async () => {
    const { user, error } = await requireRole(["admin", "cleaner"]);
    return error ?? ok(cleaningService.itemsFor(user));
  });
