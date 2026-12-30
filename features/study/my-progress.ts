import type { Problem, Study, StudyRecord } from "@/types/study";
import type { DayPlan } from "./day-plan";
import { addDays, daysBetween, daysInMonth, solvedOn, weekOf } from "./date";
import { retryDaysOf } from "./grove";

export type TodayProblem = { id: string; title: string; isDone: boolean };

export type CalendarDay = {
  date: string;
  day: number;
  state: "done" | "today" | "missed" | "upcoming";
};

/** 월요일부터 시작하는 이번 달 달력. blanks는 1일 앞의 빈칸 수입니다. */
export type MonthCalendar = { year: number; month: number; blanks: number; days: CalendarDay[] };

/** 스터디 기간의 달력들과, 그중 이번 달의 자리 */
export type Calendar = { months: MonthCalendar[]; current: number };

export type RetryGroup = "late" | "today" | "upcoming" | "anytime";

export type RetryItem = {
  problem: Problem;
  /** 마지막으로 남긴 기록의 학습 단계 */
  studyLevel: StudyRecord["studyLevel"];
  group: RetryGroup;
  /** 다시 풀 날까지 남은 날 수. 지났으면 음수입니다. */
  daysLeft: number;
  dueDate: string;
  /** 마지막으로 푼 날 */
  solvedDate: string;
};

export type MyProgress = ReturnType<typeof buildMyProgress>;

type ProgressInput = {
  study: Study;
  problems: Problem[];
  /** 로그인한 사용자의 기록만 */
  records: StudyRecord[];
  today: string;
  plan: DayPlan;
};

export function buildMyProgress({ study, problems, records, today, plan }: ProgressInput) {
  const solved = new Set(records.map((record) => record.problemId));
  const commonOn = (date: string) => problems.filter((p) => p.isCommon && p.date === date);
  const doneOn = (date: string) => commonOn(date).filter((p) => solved.has(p.id)).length;
  /** 그날 공통 문제를 모두 풀었는지 */
  const isDone = (date: string) => {
    const { length } = commonOn(date);
    return length > 0 && doneOn(date) === length;
  };

  const monthOf = (month: string): MonthCalendar => {
    const firstDay = `${month}-01`;
    return {
      year: Number(month.slice(0, 4)),
      month: Number(month.slice(5)),
      blanks: weekOf(firstDay).indexOf(firstDay),
      days: Array.from({ length: daysInMonth(firstDay) }, (_, i) => {
        const date = addDays(firstDay, i);
        const state = isDone(date)
          ? "done"
          : date === today
            ? "today"
            : date < today
              ? "missed"
              : "upcoming";
        return { date, day: i + 1, state };
      }),
    };
  };
  // 스터디 기간의 모든 달. 이번 달은 늘 들어갑니다.
  const thisMonth = today.slice(0, 7);
  const first = (study.startDate ?? today).slice(0, 7);
  const last = (study.finalGoalDate ?? today).slice(0, 7);
  const months: MonthCalendar[] = [];
  for (
    let month = first < thisMonth ? first : thisMonth;
    month <= (last > thisMonth ? last : thisMonth);
    month = addDays(`${month}-01`, daysInMonth(`${month}-01`)).slice(0, 7)
  ) {
    months.push(monthOf(month));
  }
  const calendar: Calendar = {
    months,
    current: months.findIndex(({ days }) => days.some(({ date }) => date === today)),
  };

  const todayProblems: TodayProblem[] = commonOn(today).map(({ id, title }) => ({
    id,
    title,
    isDone: solved.has(id),
  }));

  const retries = findRetries(problems, records, today, retryDaysOf(study), plan);
  return {
    calendar,
    todayProblems,
    todayDone: doneOn(today),
    dailyGoal: todayProblems.length || study.dailyProblemCount,
    remaining: todayProblems.filter((problem) => !problem.isDone).length,
    weekDoneDays: weekOf(today).filter(isDone).length,
    retries,
    /** 오늘까지 다시 풀어야 하는 문제 수 */
    retryCount: retries.filter(({ group }) => group === "late" || group === "today").length,
  };
}

/** 문제마다 마지막 기록을 보고 다시 풀 문제를 고릅니다. 내가 미룬 날이 있으면 그날로 봅니다. */
export function findRetries(
  problems: Problem[],
  records: StudyRecord[],
  today: string,
  retryAfterDays: number | null,
  plan: DayPlan,
): RetryItem[] {
  if (retryAfterDays === null) return [];
  const latest = new Map<string, StudyRecord>();
  for (const record of records) {
    const previous = latest.get(record.problemId);
    if (!previous || previous.recordedAt < record.recordedAt) {
      latest.set(record.problemId, record);
    }
  }

  // 같은 링크로 두 번 등록된 문제는 가장 최근에 푼 것 하나만 남깁니다.
  const newest = new Map<string, string>();
  for (const { id, normalizedUrl } of problems) {
    const record = latest.get(id);
    const kept = latest.get(newest.get(normalizedUrl) ?? "");
    if (record && (!kept || kept.recordedAt < record.recordedAt)) newest.set(normalizedUrl, id);
  }

  return problems
    .filter(({ id, normalizedUrl }) => newest.get(normalizedUrl) === id)
    .flatMap((problem): RetryItem[] => {
      const record = latest.get(problem.id);
      if (!record || record.studyLevel === "MASTERED") return [];
      const planned = plan[problem.id];
      const isPlanned = planned !== undefined && planned > solvedOn(record);
      const dueDate = isPlanned ? planned : addDays(solvedOn(record), retryAfterDays);
      const daysLeft = daysBetween(today, dueDate);
      const group =
        record.studyLevel === "LOW_CONFIDENCE" && !isPlanned
          ? "anytime"
          : daysLeft < 0
            ? "late"
            : daysLeft === 0
              ? "today"
              : "upcoming";
      return [
        {
          problem,
          studyLevel: record.studyLevel,
          group,
          daysLeft,
          dueDate,
          solvedDate: solvedOn(record),
        },
      ];
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}
