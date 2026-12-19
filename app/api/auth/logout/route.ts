import { sessionManager } from "@/features/auth/server";
import { ok } from "@/lib/server/http";

export async function POST() {
  await sessionManager.destroy();
  return ok(null, "تم تسجيل الخروج");
}
