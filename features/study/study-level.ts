import type { StudyRecord } from "@/types/study";

export type StudyLevel = StudyRecord["studyLevel"];

export const STUDY_LEVELS: { value: StudyLevel; label: string }[] = [
  { value: "AI_HELP", label: "AI의 도움을 받음" },
  { value: "LOW_CONFIDENCE", label: "다시 똑같이 풀 자신이 없음" },
  { value: "NEED_MORE_PRACTICE", label: "관련 문제를 더 풀어봐야 함" },
  { value: "MASTERED", label: "이 문제를 거의 정복함" },
];

export function levelLabel(value: StudyLevel) {
  return STUDY_LEVELS.find((level) => level.value === value)?.label ?? value;
}

/** 고르면 다시 풀기가 어떻게 되는지 알려 주는 문구 */
export function levelEffect(value: StudyLevel, retryAfterDays: number | null) {
  if (value === "MASTERED") return "다시 풀지 않아도 돼요";
  if (retryAfterDays === null) return "기록만 저장돼요";
  if (value === "LOW_CONFIDENCE") return "필요할 때 선택해서 다시 풀어요";
  return `${retryAfterDays}일 뒤 다시 풀 문제로 추천돼요`;
}
