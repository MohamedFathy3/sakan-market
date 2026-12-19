import "server-only";
import type { Listing } from "../types/listing.types";
import type { ListingReader } from "./listing.repository";

// مصدر الداتا وقت التجربة: الـ store اللي في الذاكرة
export class InMemoryListingRepository implements ListingReader {
  constructor(private readonly listings: () => Listing[]) {}

  async findAll() { return this.listings(); }
  async findById(id: string) { return this.listings().find((l) => l.id === id); }
}
