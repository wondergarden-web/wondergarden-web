import type { Member, Problem, StudyRecord } from "@/types/study";
import { calculateMemberScore } from "@/lib/scoring/calculate-member-score";
import { TERRITORY_AREA_PER_SCORE } from "@/lib/scoring/score-config";

// 점수를 지도에서 사용할 영토 면적으로 변환합니다.
export function calculateTerritoryArea(member: Member, records: StudyRecord[], problems: Problem[]): number {
  return calculateMemberScore(member, records, problems) * TERRITORY_AREA_PER_SCORE;
}
