import { api } from "@/lib/api-client";
import { BaseService } from "@/services/base.service";
import type { CreateListingDto, Listing, ListingSettings, Moderation } from "../types/listing.types";
import type { ListingRepository } from "./listing.repository";

// التنفيذ الحقيقي للـ repository: بيكلم الـ API. بيورث CRUD الجاهز من BaseService.
export class HttpListingRepository extends BaseService<Listing, CreateListingDto> implements ListingRepository {
  constructor() {
    super("/listings");
  }

  findAll() { return this.getAll(); }
  findMine() { return this.getAll({ scope: "mine" }); }
  findMarket() { return this.getAll({ scope: "market" }); }
  async findById(id: string) { return this.getById(id); }
  moderate(id: string, changes: Moderation) { return api.patch<Listing>(`${this.endpoint}/${id}`, changes); }
  saveSettings(id: string, changes: ListingSettings) { return api.patch<Listing>(`${this.endpoint}/${id}/settings`, changes); }
}
