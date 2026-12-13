import { ok } from "@/lib/server/http";
import { destroySession } from "@/lib/server/session";

export async function POST() {
  await destroySession();
  return ok(null, "تم تسجيل الخروج");
}
