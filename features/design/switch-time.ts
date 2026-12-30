const JUST_NOW_MS = 3000;
let switchedAt = -Infinity;

/** 디자인을 바꾼 때를 적어 둡니다. */
export function markSwitched() {
  switchedAt = performance.now();
}

/** 방금 디자인을 바꿔서 화면이 새로 그려졌는지 확인합니다. */
export function isJustSwitched() {
  return performance.now() - switchedAt < JUST_NOW_MS;
}
