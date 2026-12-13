import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { ApiResponse } from "@/types/api";

export const ok = <T>(data: T, message = "تم", status = 200) =>
  NextResponse.json<ApiResponse<T>>({ success: true, data, message }, { status });

export const fail = (message: string, status = 400, errors?: Record<string, string[]>) =>
  NextResponse.json<ApiResponse<null>>({ success: false, data: null, message, errors }, { status });

export async function parseBody<S extends z.ZodType>(request: Request, schema: S) {
  const result = schema.safeParse(await request.json().catch(() => null));
  return result.success
    ? { data: result.data as z.infer<S>, error: null }
    : { data: null, error: fail("البيانات غير صحيحة", 422, z.flattenError(result.error).fieldErrors as Record<string, string[]>) };
}
