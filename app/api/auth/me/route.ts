import { getSessionUser } from "@/features/auth/server";
import { ok } from "@/lib/server/http";

export async function GET() {
  return ok(await getSessionUser());
}
