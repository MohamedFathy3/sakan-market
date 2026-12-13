import type { Metadata } from "next";
import { ListingGrid } from "@/components/listings/listing-card";
import { SearchBar } from "@/components/listings/search-bar";
import { getPublicListings } from "@/lib/server/listings";
import type { ListingType, Purpose } from "@/types/listing";

export const metadata: Metadata = { title: "الإعلانات", alternates: { canonical: "/listings" } };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ListingsPage({ searchParams }: Props) {
  const params = await searchParams;
  const text = (key: string) => (typeof params[key] === "string" ? (params[key] as string).trim() : "");
  const filters = {
    q: text("q") || undefined,
    city: text("city") || undefined,
    purpose: (["sale", "rent"].includes(text("purpose")) ? text("purpose") : undefined) as Purpose | undefined,
    type: (["chalet", "apartment", "villa", "studio"].includes(text("type")) ? text("type") : undefined) as ListingType | undefined,
    maxPrice: Number(text("maxPrice")) || undefined,
  };
  const listings = await getPublicListings(filters);
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-bold">الإعلانات</h1>
      <SearchBar {...filters} />
      <ListingGrid listings={listings} />
    </div>
  );
}
