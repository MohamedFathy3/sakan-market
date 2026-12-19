import "server-only";
import type { Metadata } from "next";
import { publicListingService } from "./index";

// بيانات الـ SEO لصفحة الإعلان
export async function listingMetadata(id: string): Promise<Metadata> {
  const listing = await publicListingService.get(id);
  if (!listing) return { title: "الإعلان مش موجود" };
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
    alternates: { canonical: `/listings/${listing.id}` },
  };
}
