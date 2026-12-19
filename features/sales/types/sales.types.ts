import type { z } from "zod";
import type { visitSchema } from "../schemas/sales.schema";

export type VisitDto = z.infer<typeof visitSchema>;

export interface VisitStats {
  total: number;
  byListing: { listingId: string; title: string; count: number }[];
}
