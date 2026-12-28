import { isPreviewingInBrowser } from "@/features/preview/preview-cookie";
import { savePreview } from "@/features/preview/save-preview";
import type { ApiFailure, ApiSuccess } from "@/lib/api-response";

export type PostResult<T> = { data: T; error: null } | { data: null; error: string };

/** API에 저장을 요청하고, 실패하면 화면에 보여줄 문구를 돌려줍니다. */
export async function postJson<T>(
  url: string,
  body: unknown,
  method: "POST" | "PATCH" | "DELETE" = "POST",
): Promise<PostResult<T>> {
  try {
    if (process.env.NODE_ENV === "development" && isPreviewingInBrowser()) {
      return { data: (await savePreview(url, body)) as T, error: null };
    }
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = (await response.json()) as ApiSuccess<T> | ApiFailure;
    return result.success
      ? { data: result.data, error: null }
      : { data: null, error: result.error.message };
  } catch {
    return { data: null, error: "저장하지 못했어요. 잠시 후 다시 시도해 주세요." };
  }
}
