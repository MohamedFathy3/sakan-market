import { api } from "@/lib/api-client";
import type { LoginDto } from "../schemas/auth.schema";
import type { User } from "../types/auth.types";

export class AuthService {
  me = () => api.get<User | null>("/auth/me");
  login = (dto: LoginDto) => api.post<User>("/auth/login", dto);
  // التسجيل بيتبعت multipart: البيانات + صور البطاقة والصورة الشخصية
  register = (form: FormData) => api.post<User>("/auth/register", form);
  logout = () => api.post<null>("/auth/logout");
}

export const authService = new AuthService();
