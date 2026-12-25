import { api } from "@/lib/api-client";
import { BaseService } from "@/services/base.service";
import type { ActivityType, CreateActivityTypeDto } from "../types/activity-type.types";

class ActivityTypeService extends BaseService<ActivityType, CreateActivityTypeDto> {
  constructor() {
    super("/activity-types");
  }

  setActive = (id: string, active: boolean) => api.patch<ActivityType>(`${this.endpoint}/${id}`, { active });
}

export const activityTypeService = new ActivityTypeService();
