import "server-only";
import type { ApiResponse } from "@/types/api";
import type { Listing, ListingFilters } from "@/types/listing";
import { store } from "./store";

const API_URL = process.env.API_URL;

export function filterListings(list: Listing[], { purpose, q, city, type, maxPrice }: ListingFilters) {
  return list.filter(
    (l) =>
      (!purpose || l.purpose === purpose) &&
      (!city || l.city === city) &&
      (!type || l.type === type) &&
      (!maxPrice || l.price <= maxPrice) &&
      (!q || `${l.title} ${l.description} ${l.city}`.includes(q)),
  );
}

async function remote<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return ((await res.json()) as ApiResponse<T>).data;
}

export async function getPublicListings(filters: ListingFilters = {}) {
  const all = API_URL ? ((await remote<Listing[]>("/listings")) ?? []) : store.listings;
  return filterListings(all.filter((l) => l.status === "approved"), filters);
}

export async function getPublicListing(id: string) {
  const listing = API_URL
    ? await remote<Listing>(`/listings/${encodeURIComponent(id)}`)
    : store.listings.find((l) => l.id === id);
  return listing?.status === "approved" ? listing : null;
}
