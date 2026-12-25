import "server-only";
import { CrudController } from "@/lib/server/crud/crud-controller";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { CREATORS } from "@/features/auth/domain/roles";
import { requireRole } from "@/lib/server/guard";
import { fail, ok } from "@/lib/server/http";
import { store } from "@/lib/server/store";
import { locationSchema } from "../schemas/location.schema";
import type { LocationOption } from "../types/location.types";
import { LocationPolicy } from "./location-policy";

const locations = new InMemoryRepository(() => store.locations);

export const locationController = new CrudController(
  locations,
  locationSchema,
  new LocationPolicy(locations),
  ["admin"],
);

export async function listLocationOptions() {
  const { user, error } = await requireRole(CREATORS);
  if (error) return error;
  if (!user) return fail("سجل دخول الأول", 401);
  const items = await locations.findAll();
  return ok(user.role === "admin" ? items : items.filter((item) => item.active));
}
