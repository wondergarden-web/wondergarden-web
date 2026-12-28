import type { Route } from "next";
import type { Member, Problem, Study, StudyRecord } from "@/types/study";
import { addDays, dayLabel, solvedOn } from "./date";
import type { MyProgress } from "./my-progress";
import { toPeriods } from "./period";

/** 멤버 소식은 최근 것만 보여 줍니다. */
const MAX_NEWS = 5;

export type Notification = {
  id: string;
  kind: "member" | "problem" | "retry" | "goal";
  title: string;
  detail: string;
  href: Route;
};

type NotificationInput = {
  study: Study;
  members: Member[];
  problems: Problem[];
  records: StudyRecord[];
  today: string;
  myId: string;
  progress: MyProgress;
};

/**
 * 기획 2.6.1의 다섯 가지 알림을 지금 기록에서 계산합니다. GitHub로 보내는 일은 서버가 맡습니다.
 * todo는 오늘 할 일이라 끝내면 저절로 사라지고, news는 스터디 멤버의 소식입니다.
 */
export function buildNotifications(input: NotificationInput) {
  return { todo: findTodo(input), news: findNews(input) };
}

function findTodo({ study, records, today, myId, progress }: NotificationInput): Notification[] {
  const { todayProblems, remaining, retries, retryCount } = progress;
  const todo: Notification[] = [];
  const goalDate = study.finalGoalDate;

  if (goalDate && (goalDate === today || goalDate === addDays(today, 1))) {
    const target = toPeriods(study.milestones).reduce(
      (sum, { targetCount }) => sum + targetCount,
      0,
    );
    const solved = new Set(
      records.filter(({ memberId }) => memberId === myId).map(({ problemId }) => problemId),
    ).size;
    todo.push({
      id: `goal-${today}`,
      kind: "goal",
      title: goalDate === today ? "오늘이 최종 목표일이에요" : "내일이 최종 목표일이에요",
      detail: target > 0 ? `목표 ${target}문제 중 ${solved}문제를 풀었어요` : dayLabel(goalDate),
      href: "/study",
    });
  }
  if (remaining > 0) {
    todo.push({
      id: `problem-${today}`,
      kind: "problem",
      title: "오늘의 공통 문제가 있어요",
      detail: summarize(todayProblems.filter(({ isDone }) => !isDone).map(({ title }) => title)),
      href: "/study/problems/today",
    });
  }
  if (retryCount > 0) {
    const titles = retries
      .filter(({ group }) => group === "late" || group === "today")
      .map(({ problem }) => problem.title);
    todo.push({
      id: `retry-${today}`,
      kind: "retry",
      title: "오늘의 추천 문제가 있어요",
      detail: summarize(titles),
      href: "/study/recommendations",
    });
  }
  return todo;
}

/** 어제와 오늘 다른 멤버가 푼 문제. 최근에 푼 것부터 보여 줍니다. */
function findNews({ members, problems, records, today, myId }: NotificationInput): Notification[] {
  const names = new Map(members.map(({ githubId, displayName }) => [githubId, displayName]));
  const titles = new Map(problems.map(({ id, title }) => [id, title]));
  return records
    .filter((record) => record.memberId !== myId && solvedOn(record) >= addDays(today, -1))
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt))
    .flatMap((record): Notification[] => {
      const name = names.get(record.memberId);
      const title = titles.get(record.problemId);
      if (!name || !title) return [];
      return [
        {
          id: record.id,
          kind: "member",
          title: `${name}님이 문제를 풀었어요`,
          detail: `${title}, ${solvedOn(record) === today ? "오늘" : "어제"}`,
          href: `/study/problems/${record.problemId}` as Route,
        },
      ];
    })
    .slice(0, MAX_NEWS);
}

function summarize(titles: string[]) {
  const rest = titles.length - 2;
  return titles.slice(0, 2).join(", ") + (rest > 0 ? ` 외 ${rest}개` : "");
}
