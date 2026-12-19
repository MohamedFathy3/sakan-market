import { api } from "@/lib/api-client";
import type { LoginDto, RegisterDto } from "../schemas/auth.schema";
import type { User } from "../types/auth.types";

export class AuthService {
  me = () => api.get<User | null>("/auth/me");
  login = (dto: LoginDto) => api.post<User>("/auth/login", dto);
  register = (dto: RegisterDto) => api.post<User>("/auth/register", dto);
  logout = () => api.post<null>("/auth/logout");
}

export const authService = new AuthService();
