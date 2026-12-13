import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { getPublicListings } from "@/lib/server/listings";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await getPublicListings();
  return [
    ...["", "/listings", "/about"].map((path) => ({ url: `${siteConfig.url}${path}` })),
    ...listings.map((l) => ({ url: `${siteConfig.url}/listings/${l.id}`, lastModified: l.createdAt })),
  ];
}
