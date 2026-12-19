import { type RouteContext } from "@/lib/server/crud/crud-controller";
import { areaController } from "@/features/areas/server";

export const PUT = (request: Request, context: RouteContext) => areaController.update(request, context);
export const PATCH = (request: Request, context: RouteContext) => areaController.setActive(request, context);
export const DELETE = (request: Request, context: RouteContext) => areaController.remove(request, context);
