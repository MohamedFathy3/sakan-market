import "server-only";
import { CrudController } from "@/lib/server/crud/crud-controller";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { store } from "@/lib/server/store";
import { areaSchema } from "../schemas/area.schema";
import { AreaPolicy } from "./area-policy";

const areas = new InMemoryRepository(() => store.areas);
const cities = new InMemoryRepository(() => store.cities);

export const areaController = new CrudController(areas, areaSchema, new AreaPolicy(areas, cities), ["admin"]);
