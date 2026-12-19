import { type RouteContext } from "@/lib/server/crud/crud-controller";
import { cityController } from "@/features/cities/server";

export const PUT = (request: Request, context: RouteContext) => cityController.update(request, context);
export const PATCH = (request: Request, context: RouteContext) => cityController.setActive(request, context);
export const DELETE = (request: Request, context: RouteContext) => cityController.remove(request, context);
