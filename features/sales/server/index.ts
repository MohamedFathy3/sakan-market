import "server-only";
import { userRepository } from "@/features/auth/server";
import { listingAccess } from "@/features/listings/server";
import { store } from "@/lib/server/store";
import { SalesService } from "./sales.service";

export const salesService = new SalesService(store.visits, userRepository, listingAccess, () => store.listings);
