import Link from "next/link";
import { CheckMark } from "@/components/ui/check-mark";
import type { MyProgress } from "./my-progress";

type TodoListProps = {
  progress: Pick<MyProgress, "todayProblems" | "retryCount">;
  itemClass?: string;
};

/** 오늘의 공통 문제와 다시 풀 문제를 한 목록으로 보여 줍니다. */
export function TodoList({ progress, itemClass = "" }: TodoListProps) {
  const { todayProblems, retryCount } = progress;
  const row = `flex min-h-11 items-center gap-3 hover:underline ${itemClass}`;

  if (todayProblems.length === 0 && retryCount === 0) {
    return <p className="py-3 text-caption text-muted">아직 등록된 오늘의 공통 문제가 없어요.</p>;
  }
  return (
    <ul>
      {todayProblems.map((problem) => (
        <li key={problem.id}>
          <Link
            href={`/study/problems/today?problem=${problem.id}`}
            className={`${row} ${problem.isDone ? "text-muted" : ""}`}
          >
            <CheckMark isDone={problem.isDone} />
            <span className="min-w-0 flex-1 truncate">{problem.title}</span>
          </Link>
        </li>
      ))}
      {retryCount > 0 && (
        <li>
          <Link href="/study/recommendations" className={row}>
            <CheckMark isDone={false} />
            다시 풀기 {retryCount}문제
          </Link>
        </li>
      )}
    </ul>
  );
}
