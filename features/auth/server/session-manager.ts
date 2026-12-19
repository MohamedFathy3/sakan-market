import "server-only";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import type { User } from "../types/auth.types";
import type { UserPresenter } from "./user-presenter";
import type { UserRepository } from "./user.repository";

export const SESSION_COOKIE = "session";
const MAX_AGE = 60 * 60 * 24;

const globalSecret = globalThis as unknown as { authSecret?: string };

// جلسة موقعة بـ HMAC في httpOnly cookie
export class SessionManager {
  constructor(
    private readonly users: UserRepository,
    private readonly presenter: UserPresenter,
  ) {}

  private secret() {
    if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
    // من غير AUTH_SECRET بنولد سر عشوائي، والجلسات بتنتهي مع إعادة التشغيل
    return (globalSecret.authSecret ??= randomBytes(32).toString("hex"));
  }

  private sign(payload: string) {
    return createHmac("sha256", this.secret()).update(payload).digest("base64url");
  }

  async create(userId: string) {
    const payload = Buffer.from(JSON.stringify({ userId, exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
    (await cookies()).set(SESSION_COOKIE, `${payload}.${this.sign(payload)}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: !!process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
      path: "/",
      maxAge: MAX_AGE,
    });
  }

  async destroy() {
    (await cookies()).delete(SESSION_COOKIE);
  }

  async currentUser(): Promise<User | null> {
    const [payload, signature] = (await cookies()).get(SESSION_COOKIE)?.value.split(".") ?? [];
    if (!payload || !signature) return null;
    const expected = Buffer.from(this.sign(payload));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
    const { userId, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    const user = this.users.findById(userId);
    return user && exp > Date.now() ? this.presenter.toPublic(user) : null;
  }
}
