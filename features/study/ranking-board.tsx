import type { ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import { SCORE } from "@/lib/scoring/score-config";
import { shiftMonth, type RankRow } from "./ranking";

type RankingBoardProps = {
  month: string;
  firstMonth: string;
  currentMonth: string;
  /** 이번 달이 끝날 때까지 남은 날 수 */
  daysLeft: number;
  rows: RankRow[];
  myId: string;
};

const RULES = [
  ["공통 문제 기록", SCORE.COMMON_PROBLEM],
  ["개인 문제 기록", SCORE.PERSONAL_PROBLEM],
  ["거의 정복했을 때", SCORE.MASTERED],
  ["다시 풀어서 정복했을 때", SCORE.RETRY_SUCCESS],
  ["문제가 어려울수록", "최대 6"],
] as const;

/** 한 달 동안 땅을 많이 넓힌 순서를 보여 줍니다. */
export function RankingBoard(props: RankingBoardProps) {
  const { month, firstMonth, currentMonth, daysLeft, rows, myId } = props;
  const isCurrent = month === currentMonth;
  const label = `${Number(month.slice(5))}월`;
  const most = Math.max(1, ...rows.map(({ bushes }) => bushes));
  const hrefOf = (step: number) => `/study/ranking?month=${shiftMonth(month, step)}` as Route;

  return (
    <div className="workspace">
      <div className="workspace-side">
        <h1 className="text-title">
          <b>{label}</b> 순위
        </h1>
        <p className="mt-4 text-muted">{describe(rows, myId, isCurrent)}</p>
        <section className="calendar-sheet mt-8 max-w-md">
          <h2 className="mb-2 text-heading">덤불이 자라는 만큼</h2>
          <dl>
            {RULES.map(([name, score]) => (
              <div
                key={name}
                className="flex justify-between gap-3 border-b-2 border-line py-2.5 last:border-0"
              >
                <dt>{name}</dt>
                <dd className="font-bold tabular-nums">+{score}개</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <section aria-label={`${label} 순위`} className="workspace-sheet surface p-5 sm:p-8">
        <div className="mb-4 flex min-h-10 items-center justify-between gap-3">
          <h2 className="text-heading">
            {isCurrent ? (daysLeft > 0 ? `${daysLeft}일 남았어요` : "오늘 끝나요") : "끝난 순위"}
          </h2>
          <div className="flex items-center gap-1">
            <MonthLink
              label="이전 달"
              path="M10 3 5 8l5 5"
              href={month > firstMonth ? hrefOf(-1) : null}
            />
            <span className="min-w-12 text-center">{label}</span>
            <MonthLink label="다음 달" path="m6 3 5 5-5 5" href={isCurrent ? null : hrefOf(1)} />
          </div>
        </div>
        <ol className="@container grid gap-3">
          {rows.map((row) => (
            <li
              key={row.id}
              aria-current={row.id === myId || undefined}
              className="grid grid-cols-[2.75rem_1fr_auto] items-center gap-x-4 gap-y-2 rounded-card border-(length:--outline-width) border-outline surface px-5 py-4 aria-[current]:border-pick aria-[current]:shadow-pick"
            >
              <span
                className={`grid size-11 place-items-center stamp text-[1.25rem] font-bold ${row.rank === 1 && row.bushes > 0 ? "bg-highlight" : "bg-soft"}`}
              >
                <span className="number-center">{row.rank}</span>
                <span className="sr-only">등</span>
              </span>
              <strong className="truncate text-[1.25rem]">
                {row.name}
                {row.id === myId && <span className="ml-2 text-caption text-muted">나</span>}
              </strong>
              <span className="col-start-2 font-bold whitespace-nowrap tabular-nums @2xs:col-start-auto @2xs:text-right">
                덤불 {row.bushes}개
                <span className="block text-small text-muted">땅 {row.percent}%</span>
              </span>
              <span aria-hidden className="col-span-full h-3.5 rounded-full bg-soft">
                <span
                  className="block h-full rounded-full border-2"
                  style={{
                    width: `${(row.bushes / most) * 100}%`,
                    background: row.color.color,
                    borderColor: row.color.deep,
                    visibility: row.bushes ? undefined : "hidden",
                  }}
                />
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function describe(rows: RankRow[], myId: string, isCurrent: boolean) {
  const mine = rows.find(({ id }) => id === myId);
  if (!mine || rows.every(({ bushes }) => bushes === 0)) {
    return "아직 자란 덤불이 없어요. 문제를 기록하면 순위가 나와요.";
  }
  if (mine.rank === 1) {
    return isCurrent ? "지금 1등이에요. 땅을 가장 많이 넓혔어요." : "이 달의 1등이었어요.";
  }
  const ahead = rows.filter(({ rank }) => rank < mine.rank).at(-1)!;
  const gap = ahead.bushes - mine.bushes;
  return isCurrent
    ? `지금 ${mine.rank}등이에요. 덤불 ${gap}개를 더 키우면 ${ahead.name}님과 같아져요.`
    : `${mine.rank}등으로 끝났어요. ${ahead.name}님과 덤불 ${gap}개 차이였어요.`;
}

function MonthLink({ label, path, href }: { label: string; path: string; href: Route | null }) {
  const icon: ReactNode = (
    <svg
      width="20"
      height="20"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={path} />
    </svg>
  );
  if (!href) return <span className="grid size-10 place-items-center opacity-30">{icon}</span>;
  return (
    <Link href={href} aria-label={label} className="grid size-10 place-items-center rounded-full">
      {icon}
    </Link>
  );
}
