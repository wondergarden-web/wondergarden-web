"use client";

import { useEffect, useRef, useState } from "react";
import { MemberMark } from "@/features/garden/member-mark";
import { MemberReport } from "./member-report";
import { percentOf } from "./member-stats";
import type { RankRow } from "./ranking";

type RankingDetailProps = {
  /** "12월"처럼 읽어 줄 달 */
  label: string;
  rows: RankRow[];
  myId: string;
  /** 정원에서 성의 이름표를 눌러 들어오면 그 멤버를 펼쳐 둡니다. */
  openId?: string;
};

/** 순위표와 멤버별 자세한 기록. 표에서 이름을 누르면 아래에 그 멤버의 기록이 열립니다. */
export function RankingDetail({ label, rows, myId, openId }: RankingDetailProps) {
  const [selectedId, setSelectedId] = useState(openId ?? myId);
  const [isShown, setIsShown] = useState(openId !== undefined);
  const reportRef = useRef<HTMLDivElement>(null);

  function reveal() {
    requestAnimationFrame(() => reportRef.current?.scrollIntoView({ block: "start" }));
  }

  useEffect(() => {
    if (openId !== undefined) reveal();
  }, [openId]);

  return (
    <>
      <section aria-label={`${label} 순위표`} className="min-w-0">
        <RankTable
          rows={rows}
          myId={myId}
          onPick={(id) => {
            setSelectedId(id);
            setIsShown(true);
            reveal();
          }}
        />
      </section>
      <div ref={reportRef} className="scroll-mt-24">
        <MemberReport
          rows={rows}
          selectedId={selectedId}
          onSelect={setSelectedId}
          isShown={isShown}
          onToggle={() => setIsShown(!isShown)}
        />
      </div>
    </>
  );
}

/** 표의 숫자 칸. best는 그 칸에서 겨루는 값이고, 가장 큰 사람을 칠합니다. */
const COLUMNS: {
  label: string;
  best: (row: RankRow) => number;
  main: (row: RankRow) => string;
  sub?: (row: RankRow) => string;
}[] = [
  { label: "땅", best: (row) => row.percent, main: (row) => `${row.percent}%` },
  { label: "점수", best: ({ stats }) => stats.score, main: ({ stats }) => `${stats.score}` },
  { label: "푼 문제", best: ({ stats }) => stats.solved, main: ({ stats }) => `${stats.solved}` },
  {
    label: "공통 문제",
    best: ({ stats }) => stats.commonDone,
    main: ({ stats }) => `${percentOf(stats.commonDone, stats.commonTotal)}%`,
    sub: ({ stats }) => `${stats.commonDone}/${stats.commonTotal}`,
  },
  {
    label: "푼 날",
    best: ({ stats }) => stats.activeDays,
    main: ({ stats }) => `${percentOf(stats.activeDays, stats.dayTotal)}%`,
    sub: ({ stats }) => `${stats.activeDays}/${stats.dayTotal}일`,
  },
  {
    label: "최장 연속",
    best: ({ stats }) => stats.streak,
    main: ({ stats }) => `${stats.streak}일`,
  },
  {
    label: "다시 풀기",
    best: ({ stats }) => stats.retried,
    main: ({ stats }) => `${stats.retried}`,
  },
  {
    label: "정복함",
    best: ({ stats }) => masteredRate(stats),
    main: ({ stats }) => `${masteredRate(stats)}%`,
    sub: ({ stats }) => `${stats.levels[3].count}문제`,
  },
];

const masteredRate = ({ levels, solved }: RankRow["stats"]) => percentOf(levels[3].count, solved);

type RankTableProps = { rows: RankRow[]; myId: string; onPick: (id: string) => void };

/** 멤버마다 모든 숫자를 한 줄로 견주어 보는 표. 좁은 화면에서는 이름을 남기고 옆으로 넘깁니다. */
function RankTable({ rows, myId, onPick }: RankTableProps) {
  const best = COLUMNS.map((column) => Math.max(...rows.map(column.best)));
  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[46rem] border-separate border-spacing-0 tabular-nums">
        <thead>
          <tr className="text-small text-muted">
            <th scope="col" className="sticky left-0 z-1 bg-(--color-surface) py-2 pr-3 text-left">
              멤버
            </th>
            {COLUMNS.map(({ label }) => (
              <th key={label} scope="col" className="px-2 py-2 text-right whitespace-nowrap">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} aria-current={row.id === myId || undefined}>
              <th
                scope="row"
                className="sticky left-0 z-1 border-t-2 border-line bg-(--color-surface) py-2 pr-3 text-left"
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <span
                    className={`grid size-9 shrink-0 place-items-center stamp ${row.rank === 1 && row.solved > 0 ? "bg-highlight" : "bg-soft"}`}
                  >
                    <span className="number-center">{row.rank}</span>
                    <span className="sr-only">등</span>
                  </span>
                  <MemberMark color={row.color} />
                  <button
                    type="button"
                    onClick={() => onPick(row.id)}
                    className="py-1 underline decoration-line decoration-2 underline-offset-4 hover:decoration-current"
                  >
                    {row.name}
                    <span className="sr-only"> 자세히 보기</span>
                  </button>
                  {row.id === myId && <span className="text-small text-muted">나</span>}
                </span>
              </th>
              {COLUMNS.map((column, i) => {
                const isBest = best[i] > 0 && column.best(row) === best[i];
                return (
                  <td key={column.label} className="border-t-2 border-line px-2 py-2 text-right">
                    <span
                      className={`inline-block rounded-tag px-1.5 text-[1.1875rem] font-bold ${isBest ? "bg-highlight text-(--ink)" : ""}`}
                    >
                      {column.main(row)}
                      {isBest && <span className="sr-only"> (가장 많음)</span>}
                    </span>
                    {column.sub && (
                      <span className="block px-1.5 text-small whitespace-nowrap text-muted">
                        {column.sub(row)}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-small text-muted">
        색으로 표시된 칸이 부문별 1등이에요. 이름을 누르면 자세한 기록을 볼 수 있어요.
      </p>
    </div>
  );
}
