import "server-only";
import { randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

// تشفير الباسورد بـ scrypt. مسؤوليته الوحيدة التشفير والمقارنة
export class PasswordHasher {
  hash(password: string, salt: string = randomUUID()) {
    return `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;
  }

  verify(password: string, stored: string) {
    const [salt] = stored.split(":");
    const actual = Buffer.from(this.hash(password, salt));
    const expected = Buffer.from(stored);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
}

export const passwordHasher = new PasswordHasher();
