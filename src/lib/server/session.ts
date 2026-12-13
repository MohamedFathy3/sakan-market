import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { store, toPublicUser } from "./store";

export const SESSION_COOKIE = "session";
const MAX_AGE = 60 * 60 * 24;

const globalSecret = globalThis as unknown as { authSecret?: string };

function secret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  // من غير AUTH_SECRET بنولد سر عشوائي، والجلسات بتنتهي مع إعادة التشغيل
  return (globalSecret.authSecret ??= randomBytes(32).toString("hex"));
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export async function createSession(userId: string) {
  const payload = Buffer.from(JSON.stringify({ userId, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  (await cookies()).set(SESSION_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: !!process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
    path: "/",
    maxAge: MAX_AGE,
  });
}

export const destroySession = async () => (await cookies()).delete(SESSION_COOKIE);

export async function getSessionUser() {
  const [payload, signature] = (await cookies()).get(SESSION_COOKIE)?.value.split(".") ?? [];
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  const { userId, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
  const user = store.users.find((u) => u.id === userId);
  return user && exp > Date.now() ? toPublicUser(user) : null;
}
