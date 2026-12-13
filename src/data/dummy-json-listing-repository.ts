import type { Listing, ListingFilters } from "@/domain/listing";
import type { ListingRepository } from "@/domain/listing-repository";
import { mockListings } from "./mock-listings";

interface DummyProduct { id: number; title: string; description: string; price: number; thumbnail: string; category: string; }

export class DummyJsonListingRepository implements ListingRepository {
  constructor(private readonly endpoint = "https://dummyjson.com/products?limit=12") {}

  async getAll() {
    try {
      const response = await fetch(this.endpoint, { cache: "no-store" });
      if (!response.ok) throw new Error("DummyJSON is unavailable");
      const body = await response.json() as { products: DummyProduct[] };
      return body.products.map((product, index) => this.mapProduct(product, index));
    } catch {
      return mockListings;
    }
  }

  async findById(id: string) { return (await this.getAll()).find((listing) => listing.id === id); }
  async search(filters: ListingFilters) {
    const listings = await this.getAll();
    const query = filters.q?.toLowerCase();
    return listings.filter((listing) => (!query || listing.title.toLowerCase().includes(query)) && (!filters.city || filters.city === "all" || listing.city === filters.city) && (!filters.type || filters.type === "all" || listing.type === filters.type));
  }

  private mapProduct(product: DummyProduct, index: number): Listing {
    const base = mockListings[index % mockListings.length];
    return { ...base, id: `remote-${product.id}`, title: base.title, description: product.description, price: Math.round(product.price * 10000), imageUrl: base.imageUrl };
  }
}
