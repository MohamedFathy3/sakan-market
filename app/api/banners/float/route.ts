import { liveBanners } from "@/features/banners/server";
import { ok } from "@/lib/server/http";

export const dynamic = "force-dynamic";

export const GET = () => ok(liveBanners("float"));
