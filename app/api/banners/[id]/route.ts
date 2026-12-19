import { bannerController } from "@/features/banners/server";
import type { RouteContext } from "@/lib/server/crud/crud-controller";

export const PATCH = (request: Request, context: RouteContext) => bannerController.setActive(request, context);
export const PUT = (request: Request, context: RouteContext) => bannerController.update(request, context);
export const DELETE = (request: Request, context: RouteContext) => bannerController.remove(request, context);
