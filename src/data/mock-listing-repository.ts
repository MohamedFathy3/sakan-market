import type { Listing, ListingFilters } from "@/domain/listing";
import type { ListingRepository } from "@/domain/listing-repository";
import { mockListings } from "./mock-listings";

export class MockListingRepository implements ListingRepository {
  constructor(private readonly listings: Listing[] = mockListings) {}

  async getAll() { return [...this.listings]; }
  async findById(id: string) { return this.listings.find((listing) => listing.id === id); }
  async search(filters: ListingFilters) {
    const query = filters.q?.trim().toLowerCase();
    return this.listings.filter((listing) => {
      const matchesQuery = !query || `${listing.title} ${listing.city} ${listing.address}`.toLowerCase().includes(query);
      const matchesPurpose = !filters.purpose || filters.purpose === "all" || listing.purpose === filters.purpose;
      const matchesCity = !filters.city || filters.city === "all" || listing.city === filters.city;
      const matchesType = !filters.type || filters.type === "all" || listing.type === filters.type;
      const matchesPrice = !filters.maxPrice || listing.price <= filters.maxPrice;
      return matchesQuery && matchesPurpose && matchesCity && matchesType && matchesPrice;
    });
  }
}
