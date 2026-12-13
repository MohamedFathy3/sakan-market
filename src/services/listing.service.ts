import { api } from "@/lib/api-client";
import type { CreateListingDto, Listing, ListingStatus } from "@/types/listing";
import { BaseService } from "./base.service";

class ListingService extends BaseService<Listing, CreateListingDto> {
  constructor() {
    super("/listings");
  }
  getMine = () => this.getAll({ scope: "mine" });
  setStatus = (id: string, status: ListingStatus) => api.patch<Listing>(`${this.endpoint}/${id}`, { status });
}

export const listingService = new ListingService();
