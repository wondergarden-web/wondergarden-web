/** 멤버가 직접 입력한 주소라서 웹 주소일 때만 링크로 씁니다. */
export function toWebUrl(url: string | undefined): string | null {
  return url && /^https?:\/\//i.test(url.trim()) ? url.trim() : null;
}
