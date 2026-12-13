import type { z } from "zod";
import type { listingSchema } from "@/schemas/listing";

export type Purpose = "sale" | "rent";
export type ListingStatus = "pending" | "approved" | "rejected";

// النوع ده هو نفسه اللي بيتبعت للـ API
export type CreateListingDto = z.infer<typeof listingSchema>;
export type UpdateListingDto = CreateListingDto;

export interface Listing extends CreateListingDto {
  id: string;
  ownerId: string;
  contactPhone: string;
  status: ListingStatus;
  createdAt: string;
}

export interface ListingFilters {
  purpose?: Purpose;
  q?: string;
  city?: string;
}

export const PURPOSE_LABELS: Record<Purpose, string> = { sale: "للبيع", rent: "للإيجار" };
export const STATUS_LABELS: Record<ListingStatus, string> = {
  pending: "في انتظار المراجعة",
  approved: "منشور",
  rejected: "مرفوض",
};
