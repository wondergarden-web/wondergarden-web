import type { Problem, Study, StudyRecord } from "@/types/study";
import { addDays, daysBetween, daysInMonth, solvedOn, weekOf } from "./date";
import { retryDaysOf } from "./grove";
import { getPeriods, isOpenCommon } from "./period";

export type TodayProblem = { id: string; title: string; isDone: boolean };

export type CalendarDay = { day: number; state: "done" | "today" | "missed" | "upcoming" };

/** 월요일부터 시작하는 이번 달 달력. blanks는 1일 앞의 빈칸 수입니다. */
export type MonthCalendar = { month: number; blanks: number; days: CalendarDay[] };

export type RetryGroup = "late" | "today" | "upcoming" | "anytime";

export type RetryItem = {
  problem: Problem;
  /** 마지막으로 남긴 기록의 학습 단계 */
  studyLevel: StudyRecord["studyLevel"];
  group: RetryGroup;
  /** 다시 풀 날까지 남은 날 수. 지났으면 음수입니다. */
  daysLeft: number;
  dueDate: string;
};

export type MyProgress = ReturnType<typeof buildMyProgress>;

type ProgressInput = {
  study: Study;
  problems: Problem[];
  /** 로그인한 사용자의 기록만 */
  records: StudyRecord[];
  today: string;
};

export function buildMyProgress({ study, problems, records, today }: ProgressInput) {
  const periods = getPeriods(study, today);
  const solved = new Set(records.map((record) => record.problemId));
  const commonOn = (date: string) => problems.filter((p) => p.isCommon && p.date === date);
  const doneOn = (date: string) => commonOn(date).filter((p) => solved.has(p.id)).length;
  const isDone = (date: string) => doneOn(date) >= study.dailyProblemCount;

  const firstDay = `${today.slice(0, 8)}01`;
  const calendar: MonthCalendar = {
    month: Number(today.slice(5, 7)),
    blanks: weekOf(firstDay).indexOf(firstDay),
    days: Array.from({ length: daysInMonth(today) }, (_, i) => {
      const date = addDays(firstDay, i);
      const state = isDone(date)
        ? "done"
        : date === today
          ? "today"
          : date < today
            ? "missed"
            : "upcoming";
      return { day: i + 1, state };
    }),
  };

  const todayProblems: TodayProblem[] = problems
    .filter((problem) => isOpenCommon(problem, periods, today))
    .map(({ id, title }) => ({ id, title, isDone: solved.has(id) }));

  const retries = findRetries(problems, records, today, retryDaysOf(study));
  return {
    calendar,
    todayProblems,
    todayDone: doneOn(today),
    dailyGoal: study.dailyProblemCount,
    remaining: todayProblems.filter((problem) => !problem.isDone).length,
    weekDoneDays: weekOf(today).filter(isDone).length,
    lastWeekDoneDays: weekOf(addDays(today, -7)).filter(isDone).length,
    retries,
    /** 오늘까지 다시 풀어야 하는 문제 수 */
    retryCount: retries.filter(({ group }) => group === "late" || group === "today").length,
  };
}

// 문제마다 마지막 기록을 보고 다시 풀 문제를 고릅니다.
function findRetries(
  problems: Problem[],
  records: StudyRecord[],
  today: string,
  retryAfterDays: number | null,
): RetryItem[] {
  if (retryAfterDays === null) return [];
  const latest = new Map<string, StudyRecord>();
  for (const record of records) {
    const previous = latest.get(record.problemId);
    if (!previous || previous.recordedAt < record.recordedAt) {
      latest.set(record.problemId, record);
    }
  }

  return problems
    .flatMap((problem): RetryItem[] => {
      const record = latest.get(problem.id);
      if (!record || record.studyLevel === "MASTERED") return [];
      const dueDate = addDays(solvedOn(record), retryAfterDays);
      const daysLeft = daysBetween(today, dueDate);
      const group =
        record.studyLevel === "LOW_CONFIDENCE"
          ? "anytime"
          : daysLeft < 0
            ? "late"
            : daysLeft === 0
              ? "today"
              : "upcoming";
      return [{ problem, studyLevel: record.studyLevel, group, daysLeft, dueDate }];
    })
    .sort((a, b) => a.daysLeft - b.daysLeft);
}
