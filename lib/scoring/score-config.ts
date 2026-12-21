// 점수 규칙은 한 곳에서 관리합니다.
export const SCORE = {
  COMMON_PROBLEM: 10,
  PERSONAL_PROBLEM: 5,
  RETRY_SUCCESS: 8,
  MASTERED: 3,
} as const;

export const TERRITORY_AREA_PER_SCORE = 1;
