import type { ReactNode } from "react";
import Link from "next/link";
import type { Route } from "next";
import { AwardList } from "./award-list";
import { AwardShow } from "./award-show";
import { pickAwards } from "./member-stats";
import { shiftMonth, type RankRow } from "./ranking";
import { RankingDetail } from "./ranking-detail";

type RankingBoardProps = {
  month: string;
  firstMonth: string;
  currentMonth: string;
  /** 이번 달이 끝날 때까지 남은 날 수 */
  daysLeft: number;
  rows: RankRow[];
  myId: string;
  /** 처음부터 자세히 펼쳐 둘 멤버 */
  openId?: string;
};

/** 한 달의 순위와 상, 멤버마다의 자세한 숫자를 보여 줍니다. */
export function RankingBoard(props: RankingBoardProps) {
  const { month, firstMonth, currentMonth, daysLeft, rows, myId, openId } = props;
  const isCurrent = month === currentMonth;
  const label = `${Number(month.slice(5))}월`;
  const hrefOf = (step: number) => `/study/ranking?month=${shiftMonth(month, step)}` as Route;

  const awards = pickAwards(rows);

  return (
    <div className="workspace workspace-wide">
      <div className="workspace-side grid content-start gap-6">
        <header>
          <h1 className="text-title">
            <b>{label}</b> 순위
          </h1>
          <p className="mt-3 text-muted meadow-text">{describe(rows, myId, isCurrent)}</p>
        </header>
        {awards.length > 0 && (
          <section aria-label="이달의 상">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-heading">{isCurrent ? "지금까지의 상" : "이달의 상"}</h2>
              {/* 달이 진행되는 동안에는 카드로 충분해서, 마지막 날부터 발표합니다. */}
              {(!isCurrent || daysLeft === 0) && <AwardShow month={label} awards={awards} />}
            </div>
            <AwardList awards={awards} />
          </section>
        )}
      </div>

      <div className="workspace-sheet grid min-w-0 content-start gap-4 rounded-card surface p-5 shadow-float sm:px-8 sm:py-6">
        <div>
          <div className="flex min-h-10 items-center justify-between gap-3">
            <h2 className="text-heading">
              {isCurrent
                ? daysLeft > 0
                  ? `${daysLeft}일 남았어요`
                  : "오늘 종료돼요"
                : "최종 순위"}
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
        </div>
        <RankingDetail
          key={`${month} ${openId}`}
          label={label}
          rows={rows}
          myId={myId}
          openId={openId}
        />
      </div>
    </div>
  );
}

function describe(rows: RankRow[], myId: string, isCurrent: boolean) {
  const mine = rows.find(({ id }) => id === myId);
  if (!mine || rows.every(({ solved }) => solved === 0)) {
    return "아직 푼 문제가 없어요. 문제를 기록하면 순위가 표시돼요.";
  }
  if (mine.rank === 1) {
    return isCurrent ? "지금 1등이에요. 땅을 가장 많이 넓혔어요." : "이 달의 1등이었어요.";
  }
  const ahead = rows.filter(({ rank }) => rank < mine.rank).at(-1)!;
  const gap = ahead.percent - mine.percent;
  const distance = gap > 0 ? `땅 ${gap}% 차이` : "거의 비슷한 넓이";
  return isCurrent
    ? `지금 ${mine.rank}등이에요. ${ahead.name}님과 ${distance}예요.`
    : `${mine.rank}등으로 마감했어요. ${ahead.name}님과 ${distance}였어요.`;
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
