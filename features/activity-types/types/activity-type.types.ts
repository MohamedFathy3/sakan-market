import type { z } from "zod";
import type { activityTypeSchema } from "../schemas/activity-type.schema";

export type CreateActivityTypeDto = z.infer<typeof activityTypeSchema>;

// نوع نشاط (بنانا بوت، جت سكي...): الأدمن بيضيفه ويوقفه، ويظهر في خانة «النوع»
export interface ActivityType extends CreateActivityTypeDto {
  id: string;
  active: boolean;
  createdAt: string;
  used?: number; // عدد الأنشطة اللي من النوع ده (للأدمن)
}
