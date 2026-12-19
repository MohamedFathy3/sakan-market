import type { z } from "zod";
import type { areaSchema } from "../schemas/area.schema";

export type CreateAreaDto = z.infer<typeof areaSchema>;

export interface Area extends CreateAreaDto {
  id: string;
  active: boolean;
  createdAt: string;
}
