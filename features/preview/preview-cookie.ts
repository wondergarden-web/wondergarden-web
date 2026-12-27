export const PREVIEW_COOKIE = "wg-preview";

/** 브라우저에서 미리보기 중인지 확인합니다. */
export function isPreviewingInBrowser() {
  return document.cookie.split("; ").some((item) => item.startsWith(`${PREVIEW_COOKIE}=`));
}
