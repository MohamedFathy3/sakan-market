import { ok } from "@/lib/server/http";
import { getSessionUser } from "@/lib/server/session";

export async function GET() {
  return ok(await getSessionUser());
}
