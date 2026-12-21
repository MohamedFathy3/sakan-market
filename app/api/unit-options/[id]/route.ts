import { type RouteContext } from "@/lib/server/crud/crud-controller";
import { unitOptionController } from "@/features/unit-options/server";

export const PUT = (request: Request, context: RouteContext) => unitOptionController.update(request, context);
export const PATCH = (request: Request, context: RouteContext) => unitOptionController.setActive(request, context);
export const DELETE = (request: Request, context: RouteContext) => unitOptionController.remove(request, context);
