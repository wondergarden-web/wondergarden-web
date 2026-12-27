import type { Design } from "@/features/design/design";
import { assignFlowerColors, type FlowerColor } from "@/features/garden/palette";
import { calculateRecordScore } from "@/lib/scoring/calculate-record-score";
import type { Member, Problem, Study, StudyRecord } from "@/types/study";
import { getPeriods, openPeriods } from "./period";
import type { StudyLevel } from "./study-level";

const DEFAULT_RETRY_DAYS = 3;

/** 다시 풀기까지 며칠을 둘지. null이면 추천하지 않습니다. */
export function retryDaysOf(study: Study): number | null {
  return study.retryAfterDays === undefined ? DEFAULT_RETRY_DAYS : study.retryAfterDays;
}

/** 풀이 기록 화면에 필요한 값 */
export type RecordSettings = {
  today: string;
  /** 푼 날로 고를 수 있는 가장 이른 날. 지난 주기의 결과가 바뀌지 않게 막습니다. */
  earliest: string;
  retryAfterDays: number | null;
  color: FlowerColor;
};

type SettingsInput = {
  study: Study;
  me: Member;
  members: Member[];
  today: string;
  design: Design;
};

export function buildRecordSettings(input: SettingsInput): RecordSettings {
  const { study, me, members, today, design } = input;
  const colors = assignFlowerColors(
    members.map((member) => member.color),
    design,
  );
  const [current] = openPeriods(getPeriods(study, today), today);
  return {
    today,
    earliest: current && current.startDate < today ? current.startDate : today,
    retryAfterDays: retryDaysOf(study),
    color: colors[members.findIndex((member) => member.githubId === me.githubId)],
  };
}

/** 이 단계로 기록하면 새로 자랄 덤불 수. 서버의 점수 규칙을 그대로 씁니다. */
export function growthOf(problem: Problem, studyLevel: StudyLevel, isRetry: boolean): number {
  return calculateRecordScore({ studyLevel, isRetry } as StudyRecord, problem);
}
