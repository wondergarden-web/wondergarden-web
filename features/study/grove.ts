import type { Design } from "@/features/design/design";
import type { StageMember } from "@/features/garden/use-season";
import type { Member, Problem, Study, StudyRecord } from "@/types/study";
import { getPeriods, openPeriods } from "./period";
import { buildSeason } from "./season";

const DEFAULT_RETRY_DAYS = 3;

/** 다시 풀기까지 며칠을 둘지. 0일로 정했으면 null이고, 추천하지 않습니다. */
export function retryDaysOf(study: Study): number | null {
  return (study.retryIntervalDays ?? DEFAULT_RETRY_DAYS) || null;
}

/** 메인 화면과 같은 지도를 그리는 데 필요한 값 */
export type GroveMap = {
  design: Design;
  month: number;
  members: StageMember[];
  myIndex: number;
};

/** 풀이 기록 화면에 필요한 값 */
export type RecordSettings = {
  today: string;
  /** 푼 날로 고를 수 있는 가장 이른 날. 지난 주기의 결과가 바뀌지 않게 막습니다. */
  earliest: string;
  retryAfterDays: number | null;
  map: GroveMap;
  /** 내가 이번 달에 푼 문제 수 */
  solvedCount: number;
};

type SettingsInput = {
  study: Study;
  me: Member;
  members: Member[];
  problems: Problem[];
  records: StudyRecord[];
  today: string;
  design: Design;
};

export function buildRecordSettings(input: SettingsInput): RecordSettings {
  const { study, me, members, today, design } = input;
  const myIndex = members.findIndex((member) => member.githubId === me.githubId);
  const season = buildSeason(input);
  const [current] = openPeriods(getPeriods(study, today), today);
  return {
    today,
    earliest: current && current.startDate < today ? current.startDate : today,
    retryAfterDays: retryDaysOf(study),
    map: { design, month: season.month, members: season.members, myIndex },
    solvedCount: season.counts[myIndex],
  };
}
