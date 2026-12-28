import type { Study } from "@/types/study";
import { addDays, daysBetween } from "@/features/study/date";
import {
  periodStarts,
  splitPeriodEnds,
  toMilestones,
  toPeriods,
  type StudyPeriod,
} from "@/features/study/period";

/** 규칙 템플릿. {방 이름}과 {목표}는 저장할 때 실제 값으로 바꿉니다. */
export const RULES_TEMPLATE = `🌱 {방 이름}의 규칙

1. 모르는 건 편하게 물어봐요
같이 배우려고 모인 곳이에요. 사소한 질문도 환영해요.

2. 서로 배려하며 말해요
사람마다 속도가 달라요. 비교하지 말고 응원해 주세요.

3. 내가 이해한 코드만 올려요
AI나 다른 사람의 코드를 참고해도 괜찮아요. 대신 직접 설명할 수 있을 때까지 공부해요.

4. 우리 목표는 {목표}예요
어려운 날에는 미리 알려 주세요.`;

/** 색이 12가지라서 한 방에 12명까지 들어올 수 있습니다. */
export const MEMBER_LIMIT = { min: 2, max: 12 };
const MAX_DAYS = 366;
const DAILY_TARGET = 2;
const DAILY_COMMON = 1;

export type RoomDraft = {
  name: string;
  rules: string;
  startDate: string;
  endDate: string;
  periods: StudyPeriod[];
  usesCommon: boolean;
  maxMembers: number;
  usesRetry: boolean;
  retryAfterDays: number;
};

export function createDraft(today: string): RoomDraft {
  const startDate = today;
  const endDate = addDays(today, 29);
  return {
    name: "",
    rules: RULES_TEMPLATE,
    startDate,
    endDate,
    periods: splitWeekly(startDate, endDate),
    usesCommon: true,
    maxMembers: 5,
    usesRetry: true,
    retryAfterDays: 3,
  };
}

export function isValidRange(startDate: string, endDate: string): boolean {
  if (!startDate || !endDate) return false;
  const days = daysBetween(startDate, endDate) + 1;
  return days >= 1 && days <= MAX_DAYS;
}

/** 지금 스터디의 설정을 고칠 수 있는 모양으로 바꿉니다. 정하지 않은 값은 새 스터디의 기본값을 씁니다. */
export function toDraft(study: Study, today: string): RoomDraft {
  const base = createDraft(today);
  const periods = toPeriods(study.milestones);
  const startDate = study.startDate ?? base.startDate;
  const endDate = periods.at(-1)?.endDate ?? study.finalGoalDate ?? addDays(startDate, 29);
  return {
    name: study.name,
    rules: study.rules ?? base.rules,
    startDate,
    endDate,
    periods: periods.length > 0 ? periods : splitWeekly(startDate, endDate),
    usesCommon: periods.length === 0 || periods.some(({ commonCount }) => commonCount > 0),
    maxMembers: study.maxMembers ?? base.maxMembers,
    usesRetry: study.retryIntervalDays !== 0,
    retryAfterDays: study.retryIntervalDays || base.retryAfterDays,
  };
}

/** 최종 목표일을 옮깁니다. 늘어난 날은 7일씩 새 주기로 붙이고, 줄어든 날은 뒤에서 잘라 냅니다. */
export function changeEndDate(
  startDate: string,
  periods: StudyPeriod[],
  endDate: string,
): StudyPeriod[] {
  const last = periods[periods.length - 1];
  if (endDate > last.endDate) {
    return [...periods, ...splitWeekly(addDays(last.endDate, 1), endDate)];
  }
  const starts = periodStarts(startDate, periods);
  const kept = periods.filter((_, i) => starts[i] <= endDate);
  return movePeriodEnd(startDate, kept, kept.length - 1, endDate);
}

/** 7일씩 나누고, 하루 2문제(공통 1문제)로 개수를 채웁니다. */
export function splitWeekly(startDate: string, endDate: string): StudyPeriod[] {
  return withCounts(
    startDate,
    splitPeriodEnds(startDate, endDate).map((end) => ({
      endDate: end,
      targetCount: 0,
      commonCount: 0,
    })),
    () => true,
  );
}

/** 주기 하나의 목표일을 옮깁니다. 길이가 바뀌는 두 주기의 개수만 다시 채웁니다. */
export function movePeriodEnd(
  startDate: string,
  periods: StudyPeriod[],
  index: number,
  endDate: string,
): StudyPeriod[] {
  const next = periods.map((period, i) => (i === index ? { ...period, endDate } : period));
  return withCounts(startDate, next, (i) => i === index || i === index + 1);
}

/** 다음 주기와 합칩니다. */
export function mergePeriod(periods: StudyPeriod[], index: number): StudyPeriod[] {
  const [a, b] = periods.slice(index, index + 2);
  const merged = {
    endDate: b.endDate,
    targetCount: a.targetCount + b.targetCount,
    commonCount: a.commonCount + b.commonCount,
  };
  return [...periods.slice(0, index), merged, ...periods.slice(index + 2)];
}

/** 마지막 주기의 뒷부분을 떼어 새 주기로 만듭니다. 7일이 넘으면 앞 7일을 남기고, 아니면 반으로 나눕니다. */
export function addPeriod(startDate: string, periods: StudyPeriod[]): StudyPeriod[] {
  const index = periods.length - 1;
  const { endDate, targetCount, commonCount } = periods[index];
  const start = periodStarts(startDate, periods)[index];
  const days = daysBetween(start, endDate) + 1;
  if (days < 2) return periods;

  const firstDays = days > 7 ? 7 : Math.ceil(days / 2);
  const firstTarget = Math.max(1, Math.round((targetCount * firstDays) / days));
  const firstCommon = Math.min(firstTarget, Math.round((commonCount * firstDays) / days));
  const restTarget = Math.max(1, targetCount - firstTarget);
  return [
    ...periods.slice(0, index),
    {
      endDate: addDays(start, firstDays - 1),
      targetCount: firstTarget,
      commonCount: firstCommon,
    },
    {
      endDate,
      targetCount: restTarget,
      commonCount: Math.min(restTarget, commonCount - firstCommon),
    },
  ];
}

/** 이 주기의 목표일로 고를 수 있는 날. 마지막 주기는 최종 목표일로 정해져 있습니다. */
export function endRangeOf(
  startDate: string,
  periods: StudyPeriod[],
  index: number,
  today?: string,
) {
  if (index >= periods.length - 1) return null;
  const start = periodStarts(startDate, periods)[index];
  return {
    // 이미 시작한 주기는 오늘보다 앞에서 끝낼 수 없습니다.
    min: today && today > start ? today : start,
    max: addDays(periods[index + 1].endDate, -1),
  };
}

function withCounts(
  startDate: string,
  periods: StudyPeriod[],
  shouldFill: (index: number) => boolean,
): StudyPeriod[] {
  const starts = periodStarts(startDate, periods);
  return periods.map((period, i) => {
    if (!shouldFill(i)) return period;
    const days = daysBetween(starts[i], period.endDate) + 1;
    return { ...period, targetCount: days * DAILY_TARGET, commonCount: days * DAILY_COMMON };
  });
}

export function goalLabel({ startDate, endDate, periods }: RoomDraft): string {
  const total = periods.reduce((sum, period) => sum + period.targetCount, 0);
  return `${daysBetween(startDate, endDate) + 1}일 동안 ${total}문제`;
}

export function fillRules(draft: RoomDraft): string {
  return draft.rules
    .replaceAll("{방 이름}", draft.name.trim() || "우리 방")
    .replaceAll("{목표}", goalLabel(draft));
}

/** POST /api/studies에 보낼 값 */
export function toStudyRequest(draft: RoomDraft, today = "") {
  const { startDate, endDate, maxMembers } = draft;
  const periods = draft.periods.map((period) => ({
    ...period,
    // 이미 끝난 주기의 개수는 바꾸지 않습니다.
    commonCount: draft.usesCommon || period.endDate < today ? period.commonCount : 0,
  }));
  const commonTotal = periods.reduce((sum, period) => sum + period.commonCount, 0);
  const days = daysBetween(startDate, endDate) + 1;
  return {
    name: draft.name.trim(),
    rules: fillRules(draft),
    startDate,
    finalGoalDate: endDate,
    milestones: toMilestones(periods),
    maxMembers,
    // 0이면 다시 풀기를 추천하지 않습니다.
    retryIntervalDays: draft.usesRetry ? draft.retryAfterDays : 0,
    // 서버는 하루 공통 문제 수가 꼭 있어야 합니다.
    dailyProblemCount: Math.max(1, Math.round(commonTotal / days)),
  };
}
