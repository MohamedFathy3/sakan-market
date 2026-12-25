import { userRepository } from "@/features/auth/server";
import { isSales, SELLERS } from "@/features/auth/domain/roles";
import { handle } from "@/lib/server/errors";
import { requireRole } from "@/lib/server/guard";
import { ok } from "@/lib/server/http";

export const GET = () =>
  handle(async () => {
    const { error } = await requireRole(SELLERS);
    if (error) return error;

    const marketers = userRepository.findAll()
      .filter((user) => isSales(user.role))
      .map(({ id, name, phone, avatarUrl, role }) => ({ id, name, phone, avatarUrl, role }));

    return ok(marketers);
  });
