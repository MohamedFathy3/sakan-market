import { areaController } from "@/features/areas/server";

export const GET = () => areaController.list();
export const POST = (request: Request) => areaController.create(request);
