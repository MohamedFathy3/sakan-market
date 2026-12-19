import { cityController } from "@/features/cities/server";

export const GET = () => cityController.list();
export const POST = (request: Request) => cityController.create(request);
