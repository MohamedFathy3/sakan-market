"use client";
import { useCrud } from "@/hooks/use-crud";
import { queryKeys } from "@/lib/query-keys";
import { areaService } from "./services/area.service";
import type { Area, CreateAreaDto } from "./types/area.types";

export const useAreas = () => useCrud<Area, CreateAreaDto>(queryKeys.areas, areaService);
