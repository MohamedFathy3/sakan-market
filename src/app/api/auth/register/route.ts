import { randomUUID } from "node:crypto";
import { registerSchema } from "@/schemas/auth";
import { fail, ok, parseBody } from "@/lib/server/http";
import { createSession } from "@/lib/server/session";
import { hashPassword, store, toPublicUser } from "@/lib/server/store";

export async function POST(request: Request) {
  const { data, error } = await parseBody(request, registerSchema);
  if (error) return error;
  const email = data.email.toLowerCase();
  if (store.users.some((u) => u.email === email)) return fail("الإيميل متسجل قبل كده", 409);
  const user = {
    id: randomUUID(), name: data.name, email, phone: data.phone, role: data.role,
    passwordHash: hashPassword(data.password),
  };
  store.users.push(user);
  await createSession(user.id);
  return ok(toPublicUser(user), "تم إنشاء الحساب", 201);
}
