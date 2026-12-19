import { z } from "zod";

export const picksSchema = z.object({ listingId: z.string().min(1), picked: z.boolean() });
export const visitSchema = z.object({ ref: z.string().min(1).max(60), listingId: z.string().max(60).optional(), visitor: z.string().min(8).max(60) });
