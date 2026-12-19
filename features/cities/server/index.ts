import "server-only";
import { CrudController } from "@/lib/server/crud/crud-controller";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { store } from "@/lib/server/store";
import { citySchema } from "../schemas/city.schema";
import { CityPolicy } from "./city-policy";

// Composition root للمدن (والمناطق بتتحقق منها عشان منمسحش مدينة فيها مناطق)
const cities = new InMemoryRepository(() => store.cities);
const areas = new InMemoryRepository(() => store.areas);

export const cityController = new CrudController(cities, citySchema, new CityPolicy(cities, areas), ["admin"]);
