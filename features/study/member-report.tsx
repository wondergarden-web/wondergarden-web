"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { buttonClass } from "@/components/ui/button";
import { Tag } from "@/components/ui/tag";
import { MemberMark } from "@/features/garden/member-mark";
import { LevelMark } from "./level-mark";
import { percentOf, type MemberStats } from "./member-stats";
import { PageTurner } from "./paged-list";
import type { RankRow } from "./ranking";
import { levelLabel } from "./study-level";

/** 푼 문제를 한 쪽에 보여 주는 개수 */
const PAGE = 10;

type MemberReportProps = {
  rows: RankRow[];
  selectedId: string;
  onSelect: (id: string) => void;
  isShown: boolean;
  onToggle: () => void;
};

/** 멤버를 골라 이해한 정도, 푼 날, 유형, 푼 문제를 숫자로 자세히 봅니다. 첫 화면에 순위표까지만 보이도록 접어 둡니다. */
export function MemberReport({ rows, selectedId, onSelect, isShown, onToggle }: MemberReportProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [turned, setTurned] = useState({ id: selectedId, page: 0 });
  // 다른 멤버를 고르면 첫 쪽부터 봅니다.
  const page = turned.id === selectedId ? turned.page : 0;
  const setPage = (next: number) => setTurned({ id: selectedId, page: next });
  const row = rows.find(({ id }) => id === selectedId) ?? rows[0];
  if (!row) return null;
  const { stats } = row;
  const pageCount = Math.ceil(stats.items.length / PAGE);
  const items = stats.items.slice(page * PAGE, (page + 1) * PAGE);

  return (
    <section aria-label="멤버별 자세한 기록">
      <h2>
        <button
          type="button"
          aria-expanded={isShown}
          aria-controls="member-report"
          onClick={onToggle}
          className={buttonClass("secondary", "flex w-full items-center justify-center gap-2")}
        >
          {isShown ? "접기" : "자세히 보기"}
          <Chevron isUp={isShown} />
        </button>
      </h2>
      <div id="member-report" hidden={!isShown}>
        <div className="mt-6 flex flex-wrap gap-2">
          {rows.map(({ id, name, color }) => (
            <button
              key={id}
              type="button"
              aria-pressed={id === row.id}
              onClick={() => onSelect(id)}
              className="flex min-h-11 items-center gap-2 rounded-full border-(length:--outline-width) border-outline surface pr-4 pl-2 font-bold hover:bg-soft aria-pressed:border-pick aria-pressed:shadow-pick"
            >
              <MemberMark color={color} />
              {name}
            </button>
          ))}
        </div>

        {stats.solved === 0 ? (
          <p className="mt-6 text-muted">{row.name}님은 해당 월에 푼 문제가 없어요.</p>
        ) : (
          <div className="@container mt-6 grid gap-8">
            <div className="grid gap-8 @2xl:grid-cols-2">
              <LevelShare stats={stats} />
              <WeekdayShare stats={stats} />
            </div>
            <div>
              <h3 className="font-bold">푼 유형</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {stats.types.map(({ label, count }) => (
                  <li key={label}>
                    <Tag>
                      {label} <span className="tabular-nums">{count}</span>
                    </Tag>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="flex min-h-11 items-center justify-between gap-3 border-t-2 border-line pt-3">
                <h3 className="min-w-0 flex-1 font-bold">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls="solved-list"
                    onClick={() => setIsOpen(!isOpen)}
                    className="flex min-h-11 w-full items-center gap-2 text-left hover:underline"
                  >
                    푼 문제 <span className="text-muted tabular-nums">{stats.items.length}</span>
                    <Chevron isUp={isOpen} />
                  </button>
                </h3>
                {isOpen && pageCount > 1 && (
                  <PageTurner label="푼 문제" page={page} count={pageCount} onTurn={setPage} />
                )}
              </div>
              <ul id="solved-list" hidden={!isOpen}>
                {items.map(({ id, problemId, title, types, level, date, isRetry }) => (
                  <li key={id} className="border-b-2 border-line">
                    <Link
                      href={`/study/problems/${problemId}` as Route}
                      className="grid min-h-12 grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-3 py-1.5 hover:bg-soft"
                    >
                      <span className="text-small text-muted tabular-nums">
                        {Number(date.slice(5, 7))}.{date.slice(8)}
                      </span>
                      <span className="flex min-w-0 flex-wrap items-center gap-x-2">
                        <span className="truncate font-bold">{title}</span>
                        <span className="text-small text-muted">{types.join(", ")}</span>
                        {isRetry && <Tag tone="highlight">다시 풀기</Tag>}
                      </span>
                      <span className="flex items-center gap-1.5 text-small">
                        <LevelMark level={level} size={20} />
                        <span className="@max-lg:sr-only">{levelLabel(level)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function Chevron({ isUp }: { isUp: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={`transition-transform ${isUp ? "rotate-180" : ""}`}
    >
      <path d="m3 6 5 5 5-5" />
    </svg>
  );
}

/** 많이 이해할수록 진한 같은 색. 뜻은 아래 목록의 글자와 그림이 알려 줍니다. */
const LEVEL_TONES = [22, 45, 70, 100];
const toneOf = (i: number) =>
  `color-mix(in srgb, var(--color-done) ${LEVEL_TONES[i]}%, var(--color-surface))`;

function LevelShare({ stats }: { stats: MemberStats }) {
  return (
    <div>
      <h3 className="font-bold">얼마나 이해했나요</h3>
      <div className="mt-3 flex flex-wrap items-center gap-x-8 gap-y-4">
        <LevelRing stats={stats} />
        <table className="min-w-60 flex-1">
          <tbody>
            {stats.levels.map(({ level, count }, i) => (
              <tr key={level}>
                <th scope="row" className="py-1 text-left font-normal">
                  <span className="flex items-center gap-2">
                    <i
                      aria-hidden
                      className="size-3.5 shrink-0 rounded-sm"
                      style={{ background: toneOf(i) }}
                    />
                    <LevelMark level={level} size={20} />
                    {levelLabel(level)}
                  </span>
                </th>
                <td className="pl-2 text-right whitespace-nowrap tabular-nums">{count}문제</td>
                <td className="w-14 text-right font-bold tabular-nums">
                  {percentOf(count, stats.solved)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const RING = { size: 176, radius: 68, width: 34 };
/** 조각 사이의 틈(px) */
const RING_GAP = 3;

/** 이해한 정도의 비율을 나타내는 고리. 가운데에 모두 몇 문제인지 적습니다. */
function LevelRing({ stats }: { stats: MemberStats }) {
  const { size, radius, width } = RING;
  const round = 2 * Math.PI * radius;
  const shown = stats.levels.map((item, i) => ({ ...item, tone: toneOf(i) }));
  const gap = shown.filter(({ count }) => count > 0).length > 1 ? RING_GAP : 0;
  return (
    <div className="relative mx-auto grid shrink-0 place-items-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        aria-hidden
        className="-rotate-90"
      >
        {shown.map(({ level, count, tone }, i) => {
          if (count === 0) return null;
          const before = shown.slice(0, i).reduce((sum, item) => sum + item.count, 0);
          const length = (count / stats.solved) * round;
          return (
            <circle
              key={level}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={tone}
              strokeWidth={width}
              strokeDasharray={`${length - gap} ${round - length + gap}`}
              strokeDashoffset={-(before / stats.solved) * round}
            />
          );
        })}
      </svg>
      <p className="absolute text-center leading-tight">
        <strong className="block text-[1.75rem] tabular-nums">{stats.solved}</strong>
        <span className="text-small text-muted">문제</span>
      </p>
    </div>
  );
}

function WeekdayShare({ stats }: { stats: MemberStats }) {
  const most = Math.max(1, ...stats.weekdays.map(({ count }) => count));
  return (
    <div>
      <h3 className="font-bold">
        푼 요일{" "}
        <span className="font-normal text-muted tabular-nums">
          {stats.dayTotal}일 중 {stats.activeDays}일 ({percentOf(stats.activeDays, stats.dayTotal)}
          %)
        </span>
      </h3>
      <ol className="mt-3 grid grid-cols-7 gap-2 text-center tabular-nums">
        {stats.weekdays.map(({ label, count }) => (
          <li key={label} className="grid">
            <span className="flex h-36 flex-col justify-end">
              <span className="font-bold">
                {count}
                <span className="sr-only">문제</span>
              </span>
              <span
                aria-hidden
                className="mx-auto mt-1 block min-h-0.5 w-full max-w-9 rounded-t bg-done"
                style={{ height: `${(count / most) * 78}%` }}
              />
            </span>
            <span className="border-t-2 border-line pt-1.5">{label}</span>
            <span className="text-small text-muted">{percentOf(count, stats.solved)}%</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
