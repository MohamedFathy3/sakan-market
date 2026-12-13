import "server-only";
import { randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { DEMO_PASSWORD, seedListings, seedUsers } from "@/mocks/seed";
import type { User } from "@/types/auth";
import type { Listing } from "@/types/listing";

// داتا في الذاكرة: بترجع لأصلها مع كل إعادة تشغيل للسيرفر
type StoredUser = User & { passwordHash: string };

export const hashPassword = (password: string, salt: string = randomUUID()) =>
  `${salt}:${scryptSync(password, salt, 32).toString("hex")}`;

export const verifyPassword = (password: string, stored: string) => {
  const [salt] = stored.split(":");
  return timingSafeEqual(Buffer.from(hashPassword(password, salt)), Buffer.from(stored));
};

const createStore = () => ({
  users: seedUsers.map((u): StoredUser => ({ ...u, passwordHash: hashPassword(DEMO_PASSWORD) })),
  listings: seedListings.map((l): Listing => ({ ...l })),
});

const globalStore = globalThis as unknown as { mockStore?: ReturnType<typeof createStore> };
export const store = (globalStore.mockStore ??= createStore());

export const toPublicUser = ({ id, name, email, phone, role }: StoredUser): User => ({ id, name, email, phone, role });
