import { can } from "@/lib/permissions";
import { fail, ok } from "@/lib/server/http";
import { getSessionUser } from "@/lib/server/session";
import { store, toPublicUser } from "@/lib/server/store";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return fail("سجل دخول الأول", 401);
  if (!can(user.role, "users.view")) return fail("مش مسموح", 403);
  return ok(store.users.map(toPublicUser));
}
