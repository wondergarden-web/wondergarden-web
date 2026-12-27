const DEFAULT_CALLBACK_URL = "/auth/check";

// 로그인 후 이동할 주소입니다. 외부 사이트로 보내지 않도록 초대 경로만 허용합니다.
export function safeCallbackUrl(value: string | string[] | undefined): string {
  return typeof value === "string" && /^\/invite\/[\w-]+$/.test(value) ? value : DEFAULT_CALLBACK_URL;
}
