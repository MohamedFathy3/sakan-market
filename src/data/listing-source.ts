import { DummyJsonListingRepository } from "./dummy-json-listing-repository";
import { MockListingRepository } from "./mock-listing-repository";

export function createListingRepository() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "https://dummyjson.com/products?limit=12";
  return baseUrl ? new DummyJsonListingRepository(baseUrl) : new MockListingRepository();
}
