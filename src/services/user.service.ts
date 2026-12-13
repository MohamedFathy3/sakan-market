import { api } from "@/lib/api-client";
import type { User } from "@/types/auth";

export const userService = { getAll: () => api.get<User[]>("/users") };
