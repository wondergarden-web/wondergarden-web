import type { Problem, StudyRecord } from "@/types/study";
import { SCORE } from "@/lib/scoring/score-config";

// 문제 유형과 학습 단계를 기준으로 하나의 풀이 기록 점수를 계산합니다.
export function calculateRecordScore(record: StudyRecord, problem: Problem): number {
  let score = problem.isCommon ? SCORE.COMMON_PROBLEM : SCORE.PERSONAL_PROBLEM;
  score += problem.difficultyScore ?? 0;

  if (record.isRetry && record.studyLevel === "MASTERED") {
    score += SCORE.RETRY_SUCCESS;
  }

  if (record.studyLevel === "MASTERED") {
    score += SCORE.MASTERED;
  }

  return score;
}
