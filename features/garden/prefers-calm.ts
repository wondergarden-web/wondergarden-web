/** 움직임을 줄이도록 설정한 기기인지 확인합니다. 브라우저에서만 씁니다. */
export function prefersCalm() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
