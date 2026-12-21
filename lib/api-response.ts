export type ApiSuccess<T> = { success: true; data: T };
export type ApiFailure = { success: false; error: { code: string; message: string } };
import type { ApiError } from "@/lib/api-error";

export function success<T>(data: T, init?: ResponseInit) {
  const body: ApiSuccess<T> = { success: true, data };
  return Response.json(body, init);
}

export function failure(error: ApiError | string, message?: string, status = 400) {
  if (typeof error === "string") {
    const body: ApiFailure = { success: false, error: { code: error, message: message ?? "요청을 처리할 수 없습니다." } };
    return Response.json(body, { status });
  }
  const body: ApiFailure = {
    success: false,
    error: { code: error.code, message: message ?? error.message },
  };
  return Response.json(body, { status: error.status });
}
