"use client";
import { useCrud } from "@/hooks/use-crud";
import { queryKeys } from "@/lib/query-keys";
import { unitOptionService } from "./services/unit-option.service";
import type { CreateUnitOptionDto, UnitOption } from "./types/unit-option.types";

export const useUnitOptions = () => useCrud<UnitOption, CreateUnitOptionDto>(queryKeys.unitOptions, unitOptionService);
