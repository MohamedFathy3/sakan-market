import { api } from "@/lib/api-client";
import type { CreateListingDto, Listing, Moderation } from "@/types/listing";
import { BaseService } from "./base.service";

class ListingService extends BaseService<Listing, CreateListingDto> {
  constructor() {
    super("/listings");
  }
  getMine = () => this.getAll({ scope: "mine" });
  moderate = (id: string, changes: Moderation) => api.patch<Listing>(`${this.endpoint}/${id}`, changes);
}

export const listingService = new ListingService();
