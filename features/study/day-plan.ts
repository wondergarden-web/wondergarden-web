import type { Problem } from "@/types/study";
import { addDays, daysBetween } from "./date";
import type { PeriodRange } from "./period";

export const DAY_PLAN_COOKIE = "wg-day-plan";

/** 내가 옮긴 문제. 문제 id → 풀기로 한 날 */
export type DayPlan = Record<string, string>;

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** 쿠키에 적은 "id:날짜" 목록을 읽습니다. 잘못된 값은 버립니다. */
export function parseDayPlan(value: string | undefined): DayPlan {
  if (!value) return {};
  return Object.fromEntries(
    decodeURIComponent(value)
      .split("~")
      .map((item) => item.split(":"))
      .filter(([id, date]) => id && DATE.test(date ?? "")),
  );
}

/** 쿠키가 커지지 않도록 지난 날짜는 빼고 적습니다. */
export function formatDayPlan(plan: DayPlan, today: string): string {
  return encodeURIComponent(
    Object.entries(plan)
      .filter(([, date]) => date >= today)
      .map(([id, date]) => `${id}:${date}`)
      .join("~"),
  );
}

/**
 * 공통 문제마다 풀 날을 정해 date에 넣습니다.
 * 내가 옮긴 날이 먼저이고, 목표일만 있는 문제는 등록한 순서대로 주기의 날들에 고르게 나눕니다.
 */
export function applyDayPlan(problems: Problem[], periods: PeriodRange[], plan: DayPlan) {
  const orders = new Map<PeriodRange, number>();
  return problems.map((problem): Problem => {
    if (!problem.isCommon) return problem;
    const { dueDate } = problem;
    const period = dueDate && periods.find((p) => p.startDate <= dueDate && dueDate <= p.endDate);
    let { date } = problem;
    if (period) {
      const order = orders.get(period) ?? 0;
      orders.set(period, order + 1);
      const days = daysBetween(period.startDate, period.endDate) + 1;
      const perDay = Math.max(1, Math.ceil(period.commonCount / days));
      date = addDays(period.startDate, Math.floor(order / perDay) % days);
    }
    return { ...problem, date: plan[problem.id] ?? date };
  });
}

/** 기간의 모든 날짜 */
export function datesOf({ startDate, endDate }: Pick<PeriodRange, "startDate" | "endDate">) {
  return Array.from({ length: daysBetween(startDate, endDate) + 1 }, (_, i) =>
    addDays(startDate, i),
  );
}
