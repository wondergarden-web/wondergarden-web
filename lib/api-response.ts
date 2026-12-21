export type ApiSuccess<T> = { success: true; data: T };
export type ApiFailure = { success: false; error: { code: string; message: string } };

export function success<T>(data: T, init?: ResponseInit) {
  const body: ApiSuccess<T> = { success: true, data };
  return Response.json(body, init);
}

export function failure(code: string, message: string, status = 400) {
  const body: ApiFailure = { success: false, error: { code, message } };
  return Response.json(body, { status });
}
