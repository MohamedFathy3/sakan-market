import { loginSchema } from "@/schemas/auth";
import { fail, ok, parseBody } from "@/lib/server/http";
import { createSession } from "@/lib/server/session";
import { store, toPublicUser, verifyPassword } from "@/lib/server/store";

export async function POST(request: Request) {
  const { data, error } = await parseBody(request, loginSchema);
  if (error) return error;
  const user = store.users.find((u) => u.email === data.email.toLowerCase());
  if (!user || !verifyPassword(data.password, user.passwordHash)) return fail("الإيميل أو كلمة المرور غلط", 401);
  await createSession(user.id);
  return ok(toPublicUser(user), "تم تسجيل الدخول");
}
