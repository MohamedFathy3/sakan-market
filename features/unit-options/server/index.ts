import "server-only";
import { CREATORS } from "@/features/auth/domain/roles";
import { requireRole } from "@/lib/server/guard";
import { CrudController } from "@/lib/server/crud/crud-controller";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { fail, ok, parseBody } from "@/lib/server/http";
import { store } from "@/lib/server/store";
import { randomUUID } from "node:crypto";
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
  const { user, error } = await requireRole(CREATORS);
  if (error) return error;
  if (!user) return fail("سجل دخول الأول", 401);
  const items = await options.findAll();
  return ok(user.role === "admin"
    ? items.filter((item) => !item.ownerId)
    : items.filter((item) => item.active && (!item.ownerId || item.ownerId === user.id)));
}

export async function createUnitOption(request: Request) {
  const { user, error } = await requireRole(CREATORS);
  if (error) return error;
  if (!user) return fail("سجل دخول الأول", 401);
  const body = await parseBody(request, unitOptionSchema);
  if (body.error) return body.error;

  const ownerId = user.role === "admin" ? undefined : user.id;
  const duplicate = (await options.findAll()).some((option) =>
    option.type === body.data.type &&
    option.name.toLocaleLowerCase() === body.data.name.toLocaleLowerCase() &&
    (user.role === "admin" ? !option.ownerId : !option.ownerId || option.ownerId === ownerId),
  );
  if (duplicate) return fail("الخيار ده موجود بالفعل في نفس النوع", 409);

  const item: UnitOption = {
    ...body.data,
    price: body.data.type === "service" && !body.data.free ? body.data.price : undefined,
    id: randomUUID(),
    ownerId,
    active: true,
    createdAt: new Date().toISOString(),
  };
  return ok(await options.add(item), "تمت إضافة الخيار", 201);
}
