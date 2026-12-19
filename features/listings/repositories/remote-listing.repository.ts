import "server-only";
import type { ApiResponse } from "@/types/api";
import type { Listing } from "../types/listing.types";
import type { ListingReader } from "./listing.repository";

// مصدر الداتا لما الباك الحقيقي يجهز (API_URL)
export class RemoteListingRepository implements ListingReader {
  constructor(private readonly baseUrl: string) {}

  private async fetchData<T>(path: string): Promise<T | null> {
    const res = await fetch(`${this.baseUrl}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return ((await res.json()) as ApiResponse<T>).data;
  }

  async findAll() { return (await this.fetchData<Listing[]>("/listings")) ?? []; }
  async findById(id: string) { return (await this.fetchData<Listing>(`/listings/${encodeURIComponent(id)}`)) ?? undefined; }
}
