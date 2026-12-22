import { api } from "@/lib/api-client";
import type { CreateUserDto } from "@/features/auth/schemas/auth.schema";
import type { User } from "@/features/auth/types/auth.types";

export class UserService {
  getAll = () => api.get<User[]>("/users");
  create = (dto: CreateUserDto) => api.post<User>("/users", dto);
  setDiscount = (id: string, discount: number) => api.patch<User>(`/users/${id}`, { discount });
  reviewIdentity = (id: string, status: "verified" | "rejected", note?: string) => api.patch<User>(`/users/${id}/identity`, { status, note });
}

export const userService = new UserService();
