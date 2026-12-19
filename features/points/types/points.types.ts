import type { z } from "zod";
import type { grantPointsSchema, promoteSchema } from "../schemas/points.schema";

export type GrantPointsDto = z.infer<typeof grantPointsSchema>;
export type PromoteDto = z.infer<typeof promoteSchema>;
