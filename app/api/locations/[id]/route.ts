import { type RouteContext } from "@/lib/server/crud/crud-controller";
import { locationController } from "@/features/locations/server";

export const PUT = (request: Request, context: RouteContext) => locationController.update(request, context);
export const PATCH = (request: Request, context: RouteContext) => locationController.setActive(request, context);
export const DELETE = (request: Request, context: RouteContext) => locationController.remove(request, context);
