import type { Route } from "next";
import { addDays, daysInMonth, dayLabel, weekOf } from "./date";
import type { MyProgress } from "./my-progress";
import { firstMonthOf, buildRanking, shiftMonth } from "./ranking";

export type Notification = {
  id: string;
  kind: "problem" | "todo" | "retry" | "week" | "ranking";
  title: string;
  detail: string;
  href: Route;
};

type NotificationInput = Omit<Parameters<typeof buildRanking>[0], "month"> & {
  myId: string;
  progress: MyProgress;
};

/** 지금 기록에서 바로 계산하는 알림입니다. 따로 저장하지 않아서, 할 일을 끝내면 저절로 사라집니다. */
export function buildNotifications({ myId, progress, ...input }: NotificationInput) {
  const { today, records } = input;
  const { todayProblems, remaining, retries, retryCount, lastWeekDoneDays } = progress;
  const todo: Notification[] = [];
  const news: Notification[] = [];

  if (remaining > 0) {
    todo.push({
      id: `problem-${today}`,
      kind: "problem",
      title: "오늘의 공통 문제가 있어요",
      detail: summarize(todayProblems.map(({ title }) => title)),
      href: "/study/problems/today",
    });
    todo.push({
      id: `todo-${today}`,
      kind: "todo",
      title: `${remaining}문제를 더 기록하면 인증이 끝나요`,
      detail: summarize(todayProblems.filter(({ isDone }) => !isDone).map(({ title }) => title)),
      href: "/study/problems/today",
    });
  }
  if (retryCount > 0) {
    const late = retries.filter(({ group }) => group === "late").length;
    todo.push({
      id: `retry-${today}`,
      kind: "retry",
      title: `다시 풀 문제가 ${retryCount}개 있어요`,
      detail: `밀린 문제 ${late}개, 오늘 풀 문제 ${retryCount - late}개`,
      href: "/study/recommendations",
    });
  }

  const lastWeek = weekOf(addDays(today, -7));
  const firstMonth = firstMonthOf(records, today);
  if (lastWeek[6].slice(0, 7) >= firstMonth) {
    news.push({
      id: `week-${lastWeek[0]}`,
      kind: "week",
      title: `지난주에는 ${lastWeekDoneDays}일 인증했어요`,
      detail: `${dayLabel(lastWeek[0])} ~ ${dayLabel(lastWeek[6])}`,
      href: "/study",
    });
  }
  const lastMonth = shiftMonth(today.slice(0, 7), -1);
  if (lastMonth >= firstMonth) {
    const rows = buildRanking({ ...input, month: lastMonth });
    const winners = rows.filter(({ rank }) => rank === 1).map(({ name }) => `${name}님`);
    const mine = rows.find(({ id }) => id === myId);
    if (rows[0]?.bushes) {
      news.push({
        id: `ranking-${lastMonth}`,
        kind: "ranking",
        title: `${Number(lastMonth.slice(5))}월 1등은 ${winners.join(", ")}이에요`,
        detail: mine
          ? `나는 ${mine.rank}등, 덤불 ${mine.bushes}개를 키웠어요`
          : `${daysInMonth(`${lastMonth}-01`)}일 동안의 결과예요`,
        href: `/study/ranking?month=${lastMonth}` as Route,
      });
    }
  }
  return { todo, news };
}

function summarize(titles: string[]) {
  const rest = titles.length - 2;
  return titles.slice(0, 2).join(", ") + (rest > 0 ? ` 외 ${rest}개` : "");
}
