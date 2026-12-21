import { listUnitOptions, unitOptionController } from "@/features/unit-options/server";

export const GET = () => listUnitOptions();
export const POST = (request: Request) => unitOptionController.create(request);
