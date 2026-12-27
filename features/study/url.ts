/** 멤버가 직접 입력한 주소라서 웹 주소일 때만 링크로 씁니다. */
export function toWebUrl(url: string | undefined): string | null {
  return url && /^https?:\/\//i.test(url.trim()) ? url.trim() : null;
}

/** 같은 문제인지 비교할 때 쓰는 주소. 서버가 normalizedUrl을 만드는 방법과 같습니다. */
export function normalizeUrl(url: string): string {
  return url.trim().replace(/\/$/, "");
}
