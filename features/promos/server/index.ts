import "server-only";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { store } from "@/lib/server/store";
import { PromoService } from "./promo.service";

export const promoService = new PromoService(
  new InMemoryRepository(() => store.promos),
  () => store.bookings,
);
