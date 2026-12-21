import { splitLines } from "@/lib/text";
import type { Listing } from "../types/listing.types";

// الصورة الأساسية وبعدها باقي الصور من غير تكرار
export const listingImages = (listing: Pick<Listing, "imageUrl" | "gallery">) => [...new Set([listing.imageUrl, ...splitLines(listing.gallery)])];
