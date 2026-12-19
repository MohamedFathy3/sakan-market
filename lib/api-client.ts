import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { env } from "@/config/env";
import type { ApiResponse } from "@/types/api";

// الملف الوحيد اللي بيكلم الـ API من المتصفح.
// التوكن في httpOnly cookie فبيتبعت لوحده مع كل request.
const http = axios.create({
  baseURL: env.API_URL || "/api",
  withCredentials: true,
  timeout: 15000,
});

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status?: number,
    readonly errors?: Record<string, string[]>,
  ) {
    super(message);
  }
}

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const { data } = await http.request<ApiResponse<T>>(config);
    if (!data.success) throw new ApiError(data.message);
    return data.data as T;
  } catch (error) {
    if (error instanceof AxiosError) {
      const body = error.response?.data as ApiResponse<never> | undefined;
      throw new ApiError(body?.message ?? "تعذر الاتصال بالسيرفر", error.response?.status, body?.errors);
    }
    throw error;
  }
}

export const api = {
  get: <T>(url: string, params?: object) => request<T>({ method: "GET", url, params }),
  post: <T>(url: string, data?: unknown) => request<T>({ method: "POST", url, data }),
  put: <T>(url: string, data: unknown) => request<T>({ method: "PUT", url, data }),
  patch: <T>(url: string, data: unknown) => request<T>({ method: "PATCH", url, data }),
  delete: <T>(url: string) => request<T>({ method: "DELETE", url }),
};
