import "server-only";
import { InMemoryRepository } from "@/lib/server/crud/repository";
import { store } from "@/lib/server/store";
import { ActivityService } from "./activity.service";

export const activityService = new ActivityService(new InMemoryRepository(() => store.activities), process.env.API_URL, () => store.locations, () => store.activityTypes);
