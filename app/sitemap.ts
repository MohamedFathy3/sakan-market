import type { MetadataRoute } from "next";
import { articles } from "@/features/home/data/home-content";
import { siteConfig } from "@/config/site";
import { publicListingService } from "@/features/listings/server";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await publicListingService.list();
  return [
    ...["", "/listings", "/activities", "/about", "/privacy", "/services", "/finishing", "/furnishing"].map((path) => ({ url: `${siteConfig.url}${path}` })),
    ...articles.map((a) => ({ url: `${siteConfig.url}/articles/${a.slug}`, lastModified: a.date })),
    ...listings.map((l) => ({ url: `${siteConfig.url}/listings/${l.id}`, lastModified: l.createdAt })),
  ];
}
