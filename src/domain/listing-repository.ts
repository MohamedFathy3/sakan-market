import type { Listing, ListingFilters } from "./listing";

export interface ListingRepository {
  getAll(): Promise<Listing[]>;
  findById(id: string): Promise<Listing | undefined>;
  search(filters: ListingFilters): Promise<Listing[]>;
}
