import "server-only";
import { availabilityCalendar } from "@/features/bookings/server/availability-calendar";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { store } from "@/lib/server/store";
import { PublicListingPresenter } from "../domain/public-listing-presenter";
import { InMemoryListingRepository } from "../repositories/in-memory-listing.repository";
import { RemoteListingRepository } from "../repositories/remote-listing.repository";
import { ListingAccess } from "./listing-access";
import { ListingCommandService } from "./listing-command.service";
import { PublicListingService } from "./public-listing.service";
import { StoreAvailabilityChecker } from "./store-availability-checker";

// Composition root: المكان الوحيد اللي بيقرر مين ينفذ إيه. باقي الكود بيعتمد على الـ interfaces.
const reader = process.env.API_URL ? new RemoteListingRepository(process.env.API_URL) : new InMemoryListingRepository(() => store.listings);
const presenter = new PublicListingPresenter((ownerId) => store.users.find((u) => u.id === ownerId)?.name);

export const publicListingService = new PublicListingService(reader, new StoreAvailabilityChecker(availabilityCalendar), presenter);

export const listingAccess = new ListingAccess(() => store.listings);

export const listingCommands = new ListingCommandService(new InMemoryRepository(() => store.listings));
