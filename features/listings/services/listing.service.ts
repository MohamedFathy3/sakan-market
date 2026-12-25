import type { CreateListingDto, ListingSettings, Moderation } from "../types/listing.types";
import { HttpListingRepository } from "../repositories/http-listing.repository";
import type { ListingRepository } from "../repositories/listing.repository";

// عمليات الإعلانات اللي الواجهة بتستخدمها. بتعتمد على الـ interface مش على axios (DIP)،
// فنقدر نبدل الـ repository أو نختبرها بنسخة وهمية.
export class ListingService {
  constructor(private readonly repository: ListingRepository) {}

  getMine() { return this.repository.findMine(); }
  getMarket() { return this.repository.findMarket(); }
  getById(id: string) { return this.repository.findById(id); }
  create(dto: CreateListingDto) { return this.repository.create(dto); }
  update(id: string, dto: CreateListingDto) { return this.repository.update(id, dto); }
  moderate(id: string, changes: Moderation) { return this.repository.moderate(id, changes); }
  saveSettings(id: string, changes: ListingSettings) { return this.repository.saveSettings(id, changes); }
  remove(id: string) { return this.repository.remove(id); }
}

export const listingService = new ListingService(new HttpListingRepository());
