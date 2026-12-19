import "server-only";
import { NextResponse } from "next/server";
import type { ApiResponse } from "@/types/api";

// خطأ بيتحول لرد HTTP. الخدمات بترميه والـ routes بتسيبه لـ handle()
export class HttpError extends Error {
  constructor(message: string, readonly status: number = 400) {
    super(message);
  }
  static unauthorized = () => new HttpError("سجل دخول الأول", 401);
  static forbidden = (message = "مش مسموح") => new HttpError(message, 403);
  static notFound = (message: string) => new HttpError(message, 404);
  static conflict = (message: string) => new HttpError(message, 409);
  static invalid = (message: string) => new HttpError(message, 422);
}

// بيلف الـ handler: أي HttpError بيرجع JSON موحد، وأي حاجة تانية بتفضل خطأ حقيقي
export async function handle(action: () => Promise<Response>): Promise<Response> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json<ApiResponse<null>>({ success: false, data: null, message: error.message }, { status: error.status });
    }
    throw error;
  }
}
