import type { Design } from "@/features/design/design";
import type { FlowerColor } from "@/features/garden/palette";
import type { Member, Problem, Study, StudyRecord } from "@/types/study";
import { daysInMonth, solvedOn } from "./date";
import { buildSeason } from "./season";

export type RankRow = {
  id: string;
  name: string;
  color: FlowerColor;
  /** 점수가 같으면 등수도 같습니다. */
  rank: number;
  /** 이 달에 자란 덤불 수. 점수 1점에 하나입니다. */
  bushes: number;
  /** 지도에서 차지한 넓이(%) */
  percent: number;
};

type RankingInput = {
  study: Study;
  members: Member[];
  problems: Problem[];
  records: StudyRecord[];
  today: string;
  design: Design;
  /** 볼 달(YYYY-MM) */
  month: string;
};

/** 한 달 동안 땅을 많이 넓힌 순서입니다. 지난달은 마지막 날까지, 이번 달은 오늘까지 셉니다. */
export function buildRanking({ month, today, ...input }: RankingInput): RankRow[] {
  const isCurrent = month === today.slice(0, 7);
  const until = isCurrent ? today : `${month}-${daysInMonth(`${month}-01`)}`;
  const { members, totals } = buildSeason({ ...input, today: until });
  return members
    .map((member, i) => ({
      id: member.id,
      name: member.name,
      color: member,
      rank: totals.filter((total) => total > totals[i]).length + 1,
      bushes: Math.round(totals[i]),
      percent: Math.round((member.shares.at(-1) ?? 0) * 100),
    }))
    .sort((a, b) => a.rank - b.rank);
}

/** 순위를 볼 수 있는 첫 달. 기록이 없으면 이번 달입니다. */
export function firstMonthOf(records: StudyRecord[], today: string): string {
  return records.reduce(
    (first, record) => {
      const month = solvedOn(record).slice(0, 7);
      return month < first ? month : first;
    },
    today.slice(0, 7),
  );
}

export function shiftMonth(month: string, step: number): string {
  const [year, value] = month.split("-").map(Number);
  return new Date(Date.UTC(year, value - 1 + step, 1)).toISOString().slice(0, 7);
}
