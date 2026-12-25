import { activityTypeController, listActivityTypes } from "@/features/activity-types/server";

export const GET = () => listActivityTypes();
export const POST = (request: Request) => activityTypeController.create(request);
