import "server-only";
import type { StoredUser } from "../types/auth.types";

export interface UserRepository {
  findAll(): StoredUser[];
  findById(id: string): StoredUser | undefined;
  findByEmail(email: string): StoredUser | undefined;
  add(user: StoredUser): StoredUser;
}

export class InMemoryUserRepository implements UserRepository {
  constructor(private readonly users: () => StoredUser[]) {}
  findAll() { return [...this.users()]; }
  findById(id: string) { return this.users().find((u) => u.id === id); }
  findByEmail(email: string) { return this.users().find((u) => u.email === email.toLowerCase()); }
  add(user: StoredUser) { this.users().push(user); return user; }
}
