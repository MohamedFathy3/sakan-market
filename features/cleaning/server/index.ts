import "server-only";
import { userRepository } from "@/features/auth/server";
import { store } from "@/lib/server/store";
import { CleaningService } from "./cleaning.service";

export const cleaningService = new CleaningService(() => store.listings, () => store.cleanings, userRepository, () => store.bookings, () => store.unitOptions);
