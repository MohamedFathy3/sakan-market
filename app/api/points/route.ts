import { pointsService } from "@/features/points/server";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok } from "@/lib/server/http";

// أرصدة الملاك والشركات وسجل الحركات (للأدمن)
export const GET = () =>
  handle(async () => {
    const { error } = await requireRole(["admin"]);
    return error ?? ok(pointsService.overview());
  });
