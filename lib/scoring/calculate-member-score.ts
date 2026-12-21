import type { Member, Problem, StudyRecord } from "@/types/study";
import { calculateRecordScore } from "@/lib/scoring/calculate-record-score";

// 한 멤버의 모든 풀이 기록을 합산합니다.
export function calculateMemberScore(member: Member, records: StudyRecord[], problems: Problem[]): number {
  const problemMap = new Map(problems.map((problem) => [problem.id, problem]));

  return records
    .filter((record) => record.memberId === member.githubId)
    .reduce((total, record) => {
      const problem = problemMap.get(record.problemId);
      return problem ? total + calculateRecordScore(record, problem) : total;
    }, 0);
}
