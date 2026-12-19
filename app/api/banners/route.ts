import { bannerController } from "@/features/banners/server";

export const GET = () => bannerController.list();
export const POST = (request: Request) => bannerController.create(request);
