import type { z } from "zod";
import type { visitSchema } from "../schemas/sales.schema";

export type VisitDto = z.infer<typeof visitSchema>;

export interface VisitStats {
  total: number;
  byListing: { listingId: string; title: string; count: number }[];
}

export interface AvailabilityRange {
  checkIn: string;
  checkOut: string;
}

export interface SalesAvailabilityUnit {
  listingId: string;
  code: string;
  title: string;
  booked: AvailabilityRange[];
  pending: AvailabilityRange[];
  blocked: string[];
}

export interface SalesAvailability {
  units: SalesAvailabilityUnit[];
}
