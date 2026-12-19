import type { z } from "zod";
import type { citySchema } from "../schemas/city.schema";

export type CreateCityDto = z.infer<typeof citySchema>;

export interface City extends CreateCityDto {
  id: string;
  active: boolean;
  createdAt: string;
}
