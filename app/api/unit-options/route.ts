import { createUnitOption, listUnitOptions } from "@/features/unit-options/server";

export const GET = () => listUnitOptions();
export const POST = (request: Request) => createUnitOption(request);
