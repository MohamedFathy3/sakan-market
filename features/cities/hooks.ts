"use client";
import { useCrud } from "@/hooks/use-crud";
import { queryKeys } from "@/lib/query-keys";
import { cityService } from "./services/city.service";
import type { CreateCityDto, City } from "./types/city.types";

export const useCities = () => useCrud<City, CreateCityDto>(queryKeys.cities, cityService);
