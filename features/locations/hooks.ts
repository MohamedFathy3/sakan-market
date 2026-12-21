"use client";
import { useCrud } from "@/hooks/use-crud";
import { queryKeys } from "@/lib/query-keys";
import { locationService } from "./services/location.service";
import type { CreateLocationDto, LocationOption } from "./types/location.types";

export const useLocations = () => useCrud<LocationOption, CreateLocationDto>(queryKeys.locations, locationService);
