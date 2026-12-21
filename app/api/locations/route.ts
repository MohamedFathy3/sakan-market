import { listLocationOptions, locationController } from "@/features/locations/server";

export const GET = () => listLocationOptions();
export const POST = (request: Request) => locationController.create(request);
