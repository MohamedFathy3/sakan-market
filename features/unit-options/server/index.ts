import "server-only";
import { SELLERS } from "@/features/auth/domain/roles";
import { requireRole } from "@/lib/server/guard";
import { CrudController } from "@/lib/server/crud/crud-controller";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { fail, ok } from "@/lib/server/http";
import { store } from "@/lib/server/store";
import { unitOptionSchema } from "../schemas/unit-option.schema";
import type { UnitOption } from "../types/unit-option.types";
import { UnitOptionPolicy } from "./unit-option-policy";

const options = new InMemoryRepository(() => store.unitOptions);

export const unitOptionController = new CrudController(
  options,
  unitOptionSchema,
  new UnitOptionPolicy(options),
  ["admin"],
);

export async function listUnitOptions() {
  const { user, error } = await requireRole(SELLERS);
  if (error) return error;
  if (!user) return fail("سجل دخول الأول", 401);
  const items = await options.findAll();
  return ok(user.role === "admin" ? items : items.filter((item) => item.active));
}
