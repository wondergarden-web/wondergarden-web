import { assignFlowerColors } from "@/features/garden/palette";
import type { Design } from "@/features/design/design";
import type { StageMember } from "@/features/garden/use-season";
import { calculateRecordScore } from "@/lib/scoring/calculate-record-score";
import { SCORE } from "@/lib/scoring/score-config";
import type { Member, Problem, Study, StudyRecord } from "@/types/study";
import { daysInMonth, solvedOn } from "./date";

// 모두가 한 달 내내 공통 문제를 풀었을 때 꽃이 덮는 넓이
const FULL_BLOOM = 0.92;

type SeasonInput = {
  study: Study;
  members: Member[];
  problems: Problem[];
  records: StudyRecord[];
  today: string;
  design: Design;
};

/**
 * 이번 달 풀이 기록으로 멤버별 날짜별 누적 점유율을 계산합니다.
 * 점수 규칙은 서버와 같은 함수를 쓰고, 같은 문제를 다시 기록한 것은 재풀이일 때만 셉니다.
 */
export function buildSeason({ study, members, problems, records, today, design }: SeasonInput) {
  const dayCount = Number(today.slice(8));
  const problemById = new Map(problems.map((problem) => [problem.id, problem]));
  const colors = assignFlowerColors(
    members.map((member) => member.color),
    design,
  );

  // 멤버마다 이번 달에 푼 문제 수
  const counts = members.map(() => 0);
  const dailyScores = members.map((member, i) => {
    const scores = new Array<number>(dayCount).fill(0);
    const counted = new Set<string>();
    const mine = records
      .filter((record) => record.memberId === member.githubId)
      .sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));

    for (const record of mine) {
      const problem = problemById.get(record.problemId);
      if (!problem) continue;
      const isRepeat = counted.has(record.problemId) && !record.isRetry;
      counted.add(record.problemId);
      const date = solvedOn(record);
      if (isRepeat || date.slice(0, 7) !== today.slice(0, 7) || date > today) continue;
      counts[i] += 1;
      scores[Number(date.slice(8)) - 1] += calculateRecordScore(record, problem);
    }
    return scores;
  });

  const totals = dailyScores.map((scores) => scores.reduce((sum, score) => sum + score, 0));
  const goal = members.length * daysInMonth(today) * study.dailyProblemCount * SCORE.COMMON_PROBLEM;
  // 목표를 넘겨도 비율로 나누므로 꽃이 화면을 넘치지 않습니다.
  const full = Math.max(
    goal,
    totals.reduce((sum, total) => sum + total, 0),
  );

  // 오늘 뒤로는 모두가 매일 하루 몫을 푼다고 보고 고르게 늘립니다. 다 합쳐도 화면을 넘지 않게 합니다.
  const daysLeft = daysInMonth(today) - dayCount;
  const perDay = ((study.dailyProblemCount * SCORE.COMMON_PROBLEM) / full) * FULL_BLOOM;
  const room = FULL_BLOOM * (1 - totals.reduce((sum, total) => sum + total, 0) / full);
  const step = Math.min(perDay, room / Math.max(1, daysLeft * members.length));

  const stageMembers: StageMember[] = members.map((member, i) => {
    const now = (totals[i] / full) * FULL_BLOOM;
    let sum = 0;
    return {
      id: member.githubId,
      name: member.displayName,
      ...colors[i],
      shares: dailyScores[i].map((score) => {
        sum += score;
        return (sum / full) * FULL_BLOOM;
      }),
      expected: Array.from({ length: daysLeft }, (_, day) => now + step * (day + 1)),
    };
  });

  return { month: Number(today.slice(5, 7)), day: dayCount, members: stageMembers, counts };
}
