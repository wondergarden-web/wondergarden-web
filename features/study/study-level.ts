import type { StudyRecord } from "@/types/study";

export type StudyLevel = StudyRecord["studyLevel"];

// 고르면 무슨 일이 생기는지 함께 알려 줍니다.
export const STUDY_LEVELS: { value: StudyLevel; label: string; effect: string }[] = [
  { value: "AI_HELP", label: "AI의 도움을 받음", effect: "3일 뒤 같은 문제를 다시 풀어요" },
  {
    value: "LOW_CONFIDENCE",
    label: "다시 똑같이 풀 자신이 없음",
    effect: "필요할 때 골라서 다시 풀어요",
  },
  {
    value: "NEED_MORE_PRACTICE",
    label: "관련 문제를 더 풀어볼 필요가 있음",
    effect: "3일 뒤 다시 풀 문제에 올라가요",
  },
  { value: "MASTERED", label: "이 문제를 거의 정복함", effect: "꽃이 조금 더 넓게 번져요" },
];

export function levelLabel(value: StudyLevel) {
  return STUDY_LEVELS.find((level) => level.value === value)?.label ?? value;
}
