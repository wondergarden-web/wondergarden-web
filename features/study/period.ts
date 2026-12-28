import type { Problem, Study } from "@/types/study";
import { addDays, daysBetween, weekOf } from "./date";

export const PERIOD_DAYS = 7;

/** 화면에서 쓰는 주기 하나. 서버의 milestones와는 이름만 다릅니다. */
export type StudyPeriod = { endDate: string; targetCount: number; commonCount: number };

export function toPeriods(milestones: Study["milestones"] = []): StudyPeriod[] {
  return milestones.map(({ endDate, problemCount, commonProblemCount }) => ({
    endDate,
    targetCount: problemCount,
    commonCount: commonProblemCount,
  }));
}

export function toMilestones(periods: StudyPeriod[]): NonNullable<Study["milestones"]> {
  return periods.map(({ endDate, targetCount, commonCount }) => ({
    endDate,
    problemCount: targetCount,
    commonProblemCount: commonCount,
  }));
}

/** 시작날짜부터 최종 목표일까지를 나눈 기간 하나 */
export type PeriodRange = {
  /** 1주기, 2주기 */
  name: string;
  startDate: string;
  endDate: string;
  commonCount: number;
};

/** 7일씩 나눈 주기의 마지막 날들. 나누어떨어지지 않으면 마지막 주기는 남은 날만큼입니다. */
export function splitPeriodEnds(startDate: string, endDate: string): string[] {
  const count = Math.ceil((daysBetween(startDate, endDate) + 1) / PERIOD_DAYS);
  return Array.from({ length: count }, (_, i) =>
    i === count - 1 ? endDate : addDays(startDate, (i + 1) * PERIOD_DAYS - 1),
  );
}

/** 주기마다 시작날짜를 붙입니다. 첫 주기는 스터디 시작날짜, 다음부터는 앞 주기 다음 날입니다. */
export function periodStarts(startDate: string, periods: Pick<StudyPeriod, "endDate">[]): string[] {
  return periods.map((_, i) => (i === 0 ? startDate : addDays(periods[i - 1].endDate, 1)));
}

/** 스터디의 주기 목록. 주기를 정하지 않은 예전 스터디는 이번 주와 다음 주로 봅니다. */
export function getPeriods(
  study: Pick<Study, "startDate" | "milestones" | "dailyProblemCount">,
  today: string,
): PeriodRange[] {
  const { startDate } = study;
  const periods = toPeriods(study.milestones);
  if (startDate && periods.length > 0) {
    const starts = periodStarts(startDate, periods);
    return periods.map((period, i) => ({
      name: `${i + 1}주기`,
      startDate: starts[i],
      endDate: period.endDate,
      commonCount: period.commonCount,
    }));
  }
  const week = weekOf(today);
  const commonCount = study.dailyProblemCount * PERIOD_DAYS;
  return [
    { name: "이번 주", startDate: week[0], endDate: week[6], commonCount },
    { name: "다음 주", startDate: addDays(week[0], 7), endDate: addDays(week[6], 7), commonCount },
  ];
}

const includes = (period: PeriodRange, date: string) =>
  period.startDate <= date && date <= period.endDate;

/** 이번 주기와 다음 주기. 시작 전이면 1주기부터, 다 끝났으면 빈 목록입니다. */
export function openPeriods(periods: PeriodRange[], today: string): PeriodRange[] {
  const index = periods.findIndex((period) => today <= period.endDate);
  return index < 0 ? [] : periods.slice(index, index + 2);
}

/** 그 주기에 등록된 공통 문제 수 */
export function countCommon(problems: Problem[], period: PeriodRange): number {
  return problems.filter(
    (problem) => problem.isCommon && includes(period, problem.dueDate ?? problem.date),
  ).length;
}

/** 이번 달 안에서 주기가 끝나는 날(1~31). 주기를 정하지 않은 스터디는 7일마다입니다. */
export function periodEndDays(study: Study, today: string): number[] {
  const ends = toPeriods(study.milestones).map(({ endDate }) => endDate);
  if (ends.length === 0) return [7, 14, 21, 28];
  return ends
    .filter((date) => date.slice(0, 7) === today.slice(0, 7))
    .map((date) => Number(date.slice(8)));
}
