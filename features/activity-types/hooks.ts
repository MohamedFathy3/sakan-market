"use client";
import { useCrud } from "@/hooks/use-crud";
import { queryKeys } from "@/lib/query-keys";
import { activityTypeService } from "./services/activity-type.service";
import type { ActivityType, CreateActivityTypeDto } from "./types/activity-type.types";

export const useActivityTypes = () => useCrud<ActivityType, CreateActivityTypeDto>(queryKeys.activityTypes, activityTypeService);
