import { api } from "@/lib/api-client";
import type { Activity, ActivityAction, CreateActivityDto } from "@/features/activities/types/activity.types";
import { BaseService } from "@/services/base.service";

class ActivityService extends BaseService<Activity, CreateActivityDto> {
  constructor() {
    super("/activities");
  }
  getMine = () => this.getAll({ scope: "mine" });
  act = (id: string, changes: ActivityAction) => api.patch<Activity>(`${this.endpoint}/${id}`, changes);
}

export const activityService = new ActivityService();
