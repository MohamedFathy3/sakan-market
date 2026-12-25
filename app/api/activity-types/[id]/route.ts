import { type RouteContext } from "@/lib/server/crud/crud-controller";
import { activityTypeController } from "@/features/activity-types/server";

export const PUT = (request: Request, context: RouteContext) => activityTypeController.update(request, context);
export const PATCH = (request: Request, context: RouteContext) => activityTypeController.setActive(request, context);
export const DELETE = (request: Request, context: RouteContext) => activityTypeController.remove(request, context);
