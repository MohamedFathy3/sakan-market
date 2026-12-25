import type { z } from "zod";
import type { unitOptionSchema } from "../schemas/unit-option.schema";

export const UNIT_OPTION_TYPES = ["amenity", "service", "houseRule", "cleaningRule"] as const;
export type UnitOptionType = (typeof UNIT_OPTION_TYPES)[number];
export type CreateUnitOptionDto = z.infer<typeof unitOptionSchema>;

export interface UnitOption extends CreateUnitOptionDto {
  id: string;
  ownerId?: string;
  active: boolean;
  createdAt: string;
}

export const UNIT_OPTION_TYPE_LABELS: Record<UnitOptionType, string> = {
  amenity: "ميزة",
  service: "خدمة",
  houseRule: "قاعدة بيت",
  cleaningRule: "لائحة تنظيف",
};
