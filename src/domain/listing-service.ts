import type { ListingRepository } from "./listing-repository";
import type { ListingFilters } from "./listing";

export class ListingService {
  constructor(private readonly repository: ListingRepository) {}

  getFeatured(limit = 6) {
    return this.repository.getAll().then((listings) => listings.filter((listing) => listing.featured).slice(0, limit));
  }

  getPopular(limit = 6) {
    return this.repository.getAll().then((listings) => listings.filter((listing) => !listing.featured).slice(0, limit));
  }

  search(filters: ListingFilters) {
    return this.repository.search(filters);
  }

  getById(id: string) {
    return this.repository.findById(id);
  }
}
