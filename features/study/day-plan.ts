import type { Problem, StudyRecord } from "@/types/study";
import { addDays, daysBetween, solvedOn } from "./date";
import type { PeriodRange } from "./period";

/** 내가 옮긴 문제. 문제 id → 풀기로 한 날 */
export type DayPlan = Record<string, string>;

/**
 * 공통 문제마다 풀 날을 정해 date에 넣습니다.
 * 내가 옮긴 날이 먼저이고, 나머지는 주기의 문제를 날마다 고르게 나눠 등록한 날부터 차례로 채웁니다.
 * 예를 들어 7일에 10문제면 앞의 사흘은 2개, 나머지는 1개씩입니다.
 */
export function applyDayPlan(
  problems: Problem[],
  periods: PeriodRange[],
  plan: DayPlan,
  myRecords: StudyRecord[],
) {
  // 처음 푼 날. 그보다 뒤로 미룬 것은 다시 풀 날짜라서 여기서는 쓰지 않습니다.
  const firstSolved = new Map<string, string>();
  for (const record of myRecords) {
    const date = solvedOn(record);
    const previous = firstSolved.get(record.problemId);
    if (!previous || date < previous) firstSolved.set(record.problemId, date);
  }
  const used = new Map<string, number>();

  return problems.map((problem): Problem => {
    if (!problem.isCommon) return problem;
    const { id, dueDate } = problem;
    const period = dueDate && periods.find((p) => p.startDate <= dueDate && dueDate <= p.endDate);
    let { date } = problem;
    if (period) {
      date = pickDay(period, date, used);
      used.set(date, (used.get(date) ?? 0) + 1);
    }
    const planned = plan[id];
    const solved = firstSolved.get(id);
    return { ...problem, date: planned && (!solved || solved >= planned) ? planned : date };
  });
}

/** 등록한 날부터 주기 끝 사이에서, 하루 몫이 남은 첫날을 고릅니다. 다 찼으면 문제가 가장 적은 날입니다. */
function pickDay(period: PeriodRange, registered: string, used: Map<string, number>) {
  const dates = datesOf(period);
  const base = Math.floor(period.commonCount / dates.length);
  const extra = period.commonCount % dates.length;
  const countOn = (date: string) => used.get(date) ?? 0;
  const open = dates.filter((date) => date >= registered);
  if (open.length === 0) return period.endDate;
  return (
    open.find((date) => countOn(date) < base + (dates.indexOf(date) < extra ? 1 : 0)) ??
    open.reduce((best, date) => (countOn(date) < countOn(best) ? date : best))
  );
}

/** 기간의 모든 날짜 */
export function datesOf({ startDate, endDate }: Pick<PeriodRange, "startDate" | "endDate">) {
  return Array.from({ length: daysBetween(startDate, endDate) + 1 }, (_, i) =>
    addDays(startDate, i),
  );
}
