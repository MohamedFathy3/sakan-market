import type { z } from "zod";
import type { locationSchema } from "../schemas/location.schema";

export const LOCATION_LEVELS = ["governorate", "city", "zone", "village", "phase"] as const;
export type LocationLevel = (typeof LOCATION_LEVELS)[number];
export type CreateLocationDto = z.infer<typeof locationSchema>;

export interface LocationOption extends CreateLocationDto {
  id: string;
  active: boolean;
  createdAt: string;
}

export const LOCATION_LEVEL_LABELS: Record<LocationLevel, string> = {
  governorate: "المحافظة",
  city: "المدينة",
  zone: "المنطقة",
  village: "القرية",
  phase: "المرحلة",
};

export const LOCATION_PARENT_LABELS: Record<LocationLevel, string> = {
  governorate: "",
  city: "المحافظة",
  zone: "المدينة",
  village: "المنطقة",
  phase: "المنطقة أو القرية",
};

export const LOCATION_LEVEL_SLUGS = {
  governorates: "governorate",
  cities: "city",
  zones: "zone",
  villages: "village",
  phases: "phase",
} as const satisfies Record<string, LocationLevel>;

export const LOCATION_LEVEL_PATHS: Record<LocationLevel, LocationLevel[]> = {
  governorate: [],
  city: ["governorate"],
  zone: ["city"],
  village: ["zone"],
  phase: ["zone", "village"],
};
